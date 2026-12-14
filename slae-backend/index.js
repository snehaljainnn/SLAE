require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');

const { extractAndChunkPolicy, retrieveRiskChunks } = require('./src/ingestion/pdfChunker');
const { extractDeterministically } = require('./src/ingestion/deterministicExtractor');
const { generateStructuredJSON } = require('./src/llm/router');
const { PolicyExtractionSchema } = require('./src/llm/schemas');
const { EXTRACTION_SYSTEM_PROMPT } = require('./src/llm/prompts');
const { translateAnalysisPayload } = require('./src/llm/translator');
const { analyzePolicyStylometry } = require('./src/engine/stylometry');
const { runMonteCarloEngine } = require('./src/engine/monteCarlo');
const { recommendCountermeasures, simulateCountermeasureBundle } = require('./src/recommender/ranker');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 } // 15 MB cap matching frontend MAX_FILE_SIZE
});

function parsePolicyContext(body = {}) {
  const sumInsured = Math.max(50000, Math.min(50000000, Number(body.sumInsured) || 500000));
  const policyAgeYears = Math.max(18, Math.min(99, Number(body.policyAgeYears) || 35));
  const hasPed = body.hasPed === true || body.hasPed === 'true' || body.hasPed === '1';
  const maxBudgetInr =
    body.maxBudgetInr && Number(body.maxBudgetInr) > 0 ? Number(body.maxBudgetInr) : undefined;

  return { sumInsured, policyAgeYears, hasPed, maxBudgetInr };
}

// Health check for Render / Railway deployment probes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'SLAE Production Engine',
    timestamp: new Date().toISOString()
  });
});

/**
 * POST /api/analyze
 * Full-PDF Hybrid RAG -> Schema-Validated Extraction -> Stylometry ->
 * Parameterized Monte Carlo Salvage -> 3-Stage Counterfactual Recommender.
 */
app.post('/api/analyze', upload.single('policyDocument'), async (req, res) => {
  const startTime = Date.now();
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded under field policyDocument.' });
    }

    const policyContext = parsePolicyContext(req.body);

    // 1. Full-PDF Extraction & Legal Section Chunking
    const { fullText, numPages, chunks } = await extractAndChunkPolicy(req.file.buffer);

    // 2. Hybrid Lexical + Dense Vector Risk Retrieval
    const topChunks = await retrieveRiskChunks(chunks, { topK: 14 });
    const contextBlock = topChunks
      .map((c) => `--- [Chunk ${c.chunkId} | Page ${c.pageNumber} | Score ${c.retrievalScore}] ---\n${c.text}`)
      .join('\n\n');

    // 3. Multi-Provider Hedged Extraction with Strict Zod Validation
    const { data: extracted, meta } = await generateStructuredJSON({
      systemInstruction: EXTRACTION_SYSTEM_PROMPT,
      contents: `Extract all material policy traps from these retrieved sections:\n\n${contextBlock}`,
      schema: PolicyExtractionSchema,
      tier: 'extraction',
      fallbackFn: () => extractDeterministically(topChunks, fullText)
    });

    // 4. Deterministic Stylometry & Linguistic Obfuscation Index (Eq. 1)
    const stylometry = analyzePolicyStylometry(fullText);

    // 5. Calibrated Baseline Monte Carlo Salvage Simulation (Eqs. 2 & 3)
    const baseline = runMonteCarloEngine({
      threats: extracted.threats,
      policyType: extracted.policyType,
      obfuscationIndex: stylometry.obfuscationIndex,
      policyContext
    });

    // 6. 3-Stage Counterfactual Countermeasure Recommender (Eq. 4)
    const { countermeasures, topBundleSummary } = await recommendCountermeasures({
      threats: extracted.threats,
      policyType: extracted.policyType,
      obfuscationIndex: stylometry.obfuscationIndex,
      policyContext,
      baselineSimulation: baseline
    });

    const latencyMs = Date.now() - startTime;

    res.json({
      // Backward-compatible core fields for existing ClassicDashboard
      tevScore: baseline.tevScore,
      threats: extracted.threats,
      riskCurve: baseline.riskCurve,

      // Extended actuarial, stylometric, and counterfactual payload
      policyType: extracted.policyType,
      insurerName: extracted.insurerName,
      numPages,
      totalChunks: chunks.length,
      policyContext,
      stylometry,
      baselineMetrics: {
        rawTev: baseline.rawTev,
        meanSalvageRatio: baseline.meanSalvageRatio,
        expectedClaimBenchmarkInr: baseline.expectedClaimBenchmarkInr,
        expectedSalvageInr: baseline.expectedSalvageInr,
        cvar95Inr: baseline.cvar95Inr,
        sumInsured: baseline.sumInsured
      },
      countermeasures,
      topBundleSummary,
      meta: {
        modelUsed: meta.modelUsed,
        latencyMs
      }
    });
  } catch (error) {
    console.error('[SLAE /api/analyze Error]:', error);
    res.status(500).json({ error: `Analysis Pipeline Failed: ${error.message}` });
  }
});

/**
 * POST /api/simulate-bundle
 * Re-runs CRN Monte Carlo locally (<20ms) when user toggles countermeasures in the UI.
 */
app.post('/api/simulate-bundle', (req, res) => {
  try {
    const {
      threats = [],
      selectedIds = [],
      policyType = 'health',
      obfuscationIndex = 0.45,
      policyContext = {}
    } = req.body || {};

    if (!Array.isArray(threats) || !Array.isArray(selectedIds)) {
      return res.status(400).json({ error: 'threats and selectedIds arrays are required.' });
    }

    const cleanContext = parsePolicyContext(policyContext);
    const baselineSimulation = runMonteCarloEngine({
      threats,
      policyType,
      obfuscationIndex: Number(obfuscationIndex) || 0.45,
      policyContext: cleanContext
    });

    const bundleResult = simulateCountermeasureBundle({
      threats,
      selectedIds,
      policyType,
      obfuscationIndex: Number(obfuscationIndex) || 0.45,
      policyContext: cleanContext,
      baselineSimulation
    });

    res.json(bundleResult);
  } catch (error) {
    console.error('[SLAE /api/simulate-bundle Error]:', error);
    res.status(500).json({ error: `Simulation Failed: ${error.message}` });
  }
});

/**
 * POST /api/translate
 * Decoupled on-demand localization into HI, MR, or GU.
 */
app.post('/api/translate', async (req, res) => {
  try {
    const { targetLang, threats = [], countermeasures = [] } = req.body || {};
    if (!targetLang) {
      return res.status(400).json({ error: 'targetLang (HI, MR, or GU) is required.' });
    }

    const translated = await translateAnalysisPayload({
      targetLang,
      threats,
      countermeasures
    });

    res.json(translated);
  } catch (error) {
    console.error('[SLAE /api/translate Error]:', error);
    res.status(500).json({ error: `Translation Failed: ${error.message}` });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`SLAE Production Backend running on port ${PORT}`);
});