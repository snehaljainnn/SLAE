require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { extractAndChunkPolicy, retrieveRiskChunks } = require('./src/ingestion/pdfChunker');
const { extractDeterministically } = require('./src/ingestion/deterministicExtractor');
const { generateStructuredJSON } = require('./src/llm/router');
const { PolicyExtractionSchema } = require('./src/llm/schemas');

const EXTRACTION_SYSTEM_PROMPT = `
You are an expert Indian insurance legal & actuarial auditor.
Analyze ONLY the retrieved policy chunks provided below (tagged with [Page X]).
Identify conditional traps, exclusions, sub-limits, waiting periods, co-pays, depreciation caps, or surrender penalties.
Rules:
1. Every threat MUST include an exact verbatimQuote copied directly from the provided chunks and its corresponding pageNumber.
2. Output strictly valid JSON matching the exact schema:
{
  "policyType": "health" | "life_pension" | "motor" | "agriculture_equipment" | "other",
  "insurerName": "string",
  "threats": [
    {
      "id": 1,
      "clause": "Section/Clause identifier",
      "clauseCategory": "room_rent_sublimit | copay | ped_waiting_period | specific_disease_waiting | disease_sublimit | deductible_excess | depreciation_cap | surrender_penalty | annuity_lockin | bonus_forfeiture | permanent_exclusion | claim_intimation_trap | other_exclusion",
      "pageNumber": 1,
      "verbatimQuote": "Exact quote from chunk (min 15 chars)",
      "severity": "High | Medium | Low",
      "actuarialParams": {
        "haircutModel": "proportional_deduction | percentage_copay | fixed_deductible | sublimit_cap | temporal_denial | linear_depreciation | surrender_haircut | administrative_denial",
        "parameterValue": 0.2,
        "maxCap": 0,
        "triggerProbability": 0.35
      },
      "EN": {
        "name": "Short threat title",
        "severity": "High | Medium | Low",
        "tagExplanation": "Technical explanation of the trap",
        "laymanTranslation": "Plain-English impact on claim payout",
        "action": "Immediate defensive step for policyholder"
      }
    }
  ]
}
  3. For temporal_denial, ALWAYS express parameterValue in MONTHS (e.g., 30 days = 1, 24 months = 24, 36 months = 36).
`;

async function main() {
  const pdfPath = process.argv[2];
  if (!pdfPath) {
    console.error('Usage: node testsprint1.js <path-to-policy.pdf>');
    process.exit(1);
  }

  const resolvedPath = path.resolve(pdfPath);
  const buffer = fs.readFileSync(resolvedPath);

  console.log(`\n1. Parsing & chunking: ${path.basename(resolvedPath)}...`);
  const { fullText, numPages, chunks } = await extractAndChunkPolicy(buffer);
  console.log(`   -> Characters: ${fullText.length} | Est. Pages: ${numPages} | Chunks: ${chunks.length}`);

  console.log('\n2. Running Hybrid Retrieval (TF-IDF + gemini-embedding-2)...');
  const topChunks = await retrieveRiskChunks(chunks, { topK: 14 });
  console.log(
    `   -> Selected ${topChunks.length} high-risk chunks across pages: [${[
      ...new Set(topChunks.map((c) => c.pageNumber))
    ].join(', ')}]`
  );

  const contextBlock = topChunks
    .map((c) => `--- [Chunk ${c.chunkId} | Page ${c.pageNumber} | Score ${c.retrievalScore}] ---\n${c.text}`)
    .join('\n\n');

  console.log('\n3. Extracting Zod-validated clauses & actuarial parameters...');
  const { data, meta } = await generateStructuredJSON({
    systemInstruction: EXTRACTION_SYSTEM_PROMPT,
    contents: `Extract all material policy traps from these retrieved sections:\n\n${contextBlock}`,
    schema: PolicyExtractionSchema,
    tier: 'extraction',
    fallbackFn: () => extractDeterministically(topChunks, fullText)
  });

  console.log(`\nSUCCESS via engine: ${meta.modelUsed} (attempt ${meta.attempt})`);
  console.log(`Policy Type: ${data.policyType} | Insurer: ${data.insurerName} | Threats Found: ${data.threats.length}`);
  console.log(JSON.stringify(data, null, 2));
}

main().catch((err) => {
  console.error('\nTEST FAILED:', err.message);
  process.exit(1);
});
