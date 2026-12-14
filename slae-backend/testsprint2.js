require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { extractAndChunkPolicy, retrieveRiskChunks } = require('./src/ingestion/pdfChunker');
const { extractDeterministically } = require('./src/ingestion/deterministicExtractor');
const { generateStructuredJSON } = require('./src/llm/router');
const { PolicyExtractionSchema } = require('./src/llm/schemas');
const { EXTRACTION_SYSTEM_PROMPT } = require('./src/llm/prompts');
const { analyzePolicyStylometry } = require('./src/engine/stylometry');
const { runMonteCarloEngine } = require('./src/engine/monteCarlo');
const { recommendCountermeasures } = require('./src/recommender/ranker');

async function main() {
  const pdfPath = process.argv[2] || 'Insurance Documents/Royal Sundaram Health Insurance.pdf';
  const buffer = fs.readFileSync(path.resolve(pdfPath));

  const { fullText, numPages, chunks } = await extractAndChunkPolicy(buffer);
  const topChunks = await retrieveRiskChunks(chunks, { topK: 14 });
  const contextBlock = topChunks
    .map((c) => `--- [Chunk ${c.chunkId} | Page ${c.pageNumber}] ---\n${c.text}`)
    .join('\n\n');

  const { data: extracted, meta } = await generateStructuredJSON({
    systemInstruction: EXTRACTION_SYSTEM_PROMPT,
    contents: `Extract all material policy traps from these retrieved sections:\n\n${contextBlock}`,
    schema: PolicyExtractionSchema,
    tier: 'extraction',
    fallbackFn: () => extractDeterministically(topChunks, fullText)
  });

  // 1. Stylometry (Equation 1)
  const stylometry = analyzePolicyStylometry(fullText);

  // 2. Baseline Monte Carlo Salvage Simulation (Equations 2 & 3)
  const policyContext = { sumInsured: 500000, policyAgeYears: 38, hasPed: true };
  const baseline = runMonteCarloEngine({
    threats: extracted.threats,
    policyType: extracted.policyType,
    obfuscationIndex: stylometry.obfuscationIndex,
    policyContext
  });

  // 3. 3-Stage Counterfactual Countermeasure Recommender (Equation 4)
  const { countermeasures, topBundleSummary } = await recommendCountermeasures({
    threats: extracted.threats,
    policyType: extracted.policyType,
    obfuscationIndex: stylometry.obfuscationIndex,
    policyContext,
    baselineSimulation: baseline
  });

  console.log(`\n=== SLAE SPRINT 2 END-TO-END REPORT (${meta.modelUsed}) ===`);
  console.log(`Insurer: ${extracted.insurerName} (${extracted.policyType}, ${numPages} pages)`);
  console.log('Stylometry:', stylometry);
  console.log('Baseline Salvage Metrics:', {
    tevScore: baseline.tevScore,
    meanSalvageRatio: `${baseline.meanSalvageRatio}%`,
    expectedSalvageInr: `₹${baseline.expectedSalvageInr.toLocaleString('en-IN')}`,
    cvar95Inr: `₹${baseline.cvar95Inr.toLocaleString('en-IN')}`
  });
  console.log('\nRanked Counterfactual Countermeasures:');
  countermeasures.forEach((c, idx) => {
    console.log(
      `  #${idx + 1} [${c.utilityScore}] ${c.title} | +${c.deltaTevPoints} TEV pts | +₹${c.expectedSalvageGainInr.toLocaleString('en-IN')} salvage | Cost: ₹${c.estimatedAnnualCostInr.toLocaleString('en-IN')}/yr`
    );
  });
  console.log('\nTop-3 Combined Bundle Rescue:', {
    mitigatedTevScore: topBundleSummary?.mitigatedTevScore,
    deltaTevPoints: topBundleSummary?.deltaTevPoints,
    expectedSalvageGainInr: topBundleSummary?.expectedSalvageGainInr,
    cvar95ReductionInr: topBundleSummary?.cvar95ReductionInr
  });
}

main().catch((err) => {
  console.error('SPRINT 2 FAILED:', err.message);
  process.exit(1);
});