const natural = require('natural');
const mitigationsCatalog = require('./mitigations.json');
const { embedTexts, cosineSimilarity } = require('../llm/router');
const { runMonteCarloEngine } = require('../engine/monteCarlo');

function cloneThreats(threats) {
  return JSON.parse(JSON.stringify(threats));
}

/**
 * Applies a countermeasure's parameterOverrides to matching threats in a cloned clause set.
 * If targetThreatId is provided, ONLY that specific clause card is modified.
 */
function applyMitigationToThreats(threats, mitigation, targetThreatId = null) {
  const cloned = cloneThreats(threats);
  const targets = new Set(mitigation.targetCategories || []);
  const ov = mitigation.parameterOverrides || {};

  for (const threat of cloned) {
    if (targetThreatId !== null && Number(threat.id) !== Number(targetThreatId)) continue;
    if (targetThreatId === null && !targets.has(threat.clauseCategory)) continue;

    const params = threat.actuarialParams || {};

    if (ov.mitigatedCompletely) {
      params.mitigatedCompletely = true;
    }
    if (typeof ov.setParameterValue === 'number') {
      params.parameterValue = ov.setParameterValue;
    }
    if (typeof ov.scaleParameterValue === 'number') {
      const currentVal = Number(params.parameterValue) || 0;
      params.parameterValue = Number((currentVal * ov.scaleParameterValue).toFixed(4));
    }
    if (typeof ov.scaleTriggerProb === 'number') {
      const currentTrig =
        params.triggerProbability !== undefined && params.triggerProbability !== null
          ? Number(params.triggerProbability)
          : 0.25;
      params.triggerProbability = Math.max(
        0.01,
        Number((currentTrig * ov.scaleTriggerProb).toFixed(4))
      );
    }

    threat.actuarialParams = params;
  }

  return cloned;
}

/**
 * Computes lexical cosine similarity fallback if dense embeddings are unavailable.
 */
function lexicalSimilarity(textA, textB) {
  const tfidf = new natural.TfIdf();
  tfidf.addDocument(textA.toLowerCase());
  tfidf.addDocument(textB.toLowerCase());

  const terms = new Set([
    ...(textA.toLowerCase().match(/[a-z]{3,}/g) || []),
    ...(textB.toLowerCase().match(/[a-z]{3,}/g) || [])
  ]);

  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const term of terms) {
    const a = tfidf.tfidf(term, 0);
    const b = tfidf.tfidf(term, 1);
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }
  return normA === 0 || normB === 0 ? 0.35 : dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * 3-Stage Counterfactual Countermeasure Recommender (Equation 4).
 */
async function recommendCountermeasures({
  threats,
  policyType = 'health',
  obfuscationIndex = 0.45,
  policyContext = {},
  baselineSimulation
}) {
  const sumInsured = Math.max(50000, Number(policyContext.sumInsured) || 500000);
  const maxBudgetInr = policyContext.maxBudgetInr ? Number(policyContext.maxBudgetInr) : Infinity;

  // Stage 1: Ontology & Budget Constraint Filtering
  const detectedCategories = new Set(threats.map((t) => t.clauseCategory));
  const candidates = mitigationsCatalog.filter((m) => {
    const categoryMatch = m.targetCategories.some((cat) => detectedCategories.has(cat));
    const policyMatch = m.policyTypes.includes(policyType) || m.policyTypes.includes('other');
    const estCost = Math.round(m.annualCostRatio * sumInsured + (m.fixedCostInr || 0));
    return categoryMatch && policyMatch && estCost <= maxBudgetInr;
  });

  if (candidates.length === 0) {
    return { countermeasures: [], topBundleSummary: null };
  }

  // Stage 2: Semantic Clause-to-Mitigation Alignment
  const clauseQueries = threats.map(
    (t) => `${t.clauseCategory}: ${t.EN?.name || ''} — ${t.verbatimQuote}`
  );
  const mitigationTexts = candidates.map(
    (m) => `${m.title}. ${m.description} (${m.irdaiReference})`
  );

  let semanticScores = new Array(candidates.length).fill(0.5);
  try {
    const allVectors = await embedTexts([...clauseQueries, ...mitigationTexts]);
    if (allVectors.length === clauseQueries.length + mitigationTexts.length) {
      const cVecs = allVectors.slice(0, clauseQueries.length);
      const mVecs = allVectors.slice(clauseQueries.length);

      semanticScores = candidates.map((cand, mIdx) => {
        let maxSim = 0;
        threats.forEach((threat, cIdx) => {
          if (cand.targetCategories.includes(threat.clauseCategory)) {
            maxSim = Math.max(maxSim, cosineSimilarity(cVecs[cIdx], mVecs[mIdx]));
          }
        });
        return maxSim;
      });
    }
  } catch (err) {
    console.warn('[SLAE Recommender] Dense embedding fallback to TF-IDF:', err.message);
    semanticScores = candidates.map((cand) => {
      let maxSim = 0;
      for (const threat of threats) {
        if (cand.targetCategories.includes(threat.clauseCategory)) {
          maxSim = Math.max(
            maxSim,
            lexicalSimilarity(threat.verbatimQuote, `${cand.title} ${cand.description}`)
          );
        }
      }
      return maxSim;
    });
  }

  // Stage 3: Counterfactual Monte Carlo Re-Ranking (ΔTEV Optimization)
  const evaluated = candidates.map((cand, idx) => {
    const counterfactualThreats = applyMitigationToThreats(threats, cand);
    const cfSim = runMonteCarloEngine({
      threats: counterfactualThreats,
      policyType,
      obfuscationIndex,
      policyContext,
      iterations: 10000
    });

    const deltaTev = Number((cfSim.rawTev - baselineSimulation.rawTev).toFixed(2));
    const deltaTevPoints = Math.max(0, cfSim.tevScore - baselineSimulation.tevScore);
    const expectedSalvageGainInr = Math.max(
      0,
      cfSim.expectedSalvageInr - baselineSimulation.expectedSalvageInr
    );
    const cvar95ReductionInr = Math.max(0, baselineSimulation.cvar95Inr - cfSim.cvar95Inr);
    const estimatedAnnualCostInr = Math.round(
      cand.annualCostRatio * sumInsured + (cand.fixedCostInr || 0)
    );

    const targetThreatIds = threats
      .filter((t) => cand.targetCategories.includes(t.clauseCategory))
      .map((t) => t.id);

    return {
      ...cand,
      targetThreatIds,
      estimatedAnnualCostInr,
      semanticAlignment: Number(semanticScores[idx].toFixed(4)),
      deltaTev: Math.max(0, deltaTev),
      deltaTevPoints,
      mitigatedTevScore: cfSim.tevScore,
      expectedSalvageGainInr,
      cvar95ReductionInr,
      mitigatedRiskCurve: cfSim.riskCurve
    };
  });

  const maxDeltaTev = Math.max(...evaluated.map((e) => e.deltaTev), 0.01);

  // Equation 4 Composite Utility Score: 0.30 Semantic + 0.45 Normalized ΔTEV + 0.25 Cost-Efficiency
  const ranked = evaluated
    .map((item) => {
      const normDelta = item.deltaTev / (maxDeltaTev + 1e-6);
      const netGain = item.expectedSalvageGainInr - item.estimatedAnnualCostInr;
      const costEfficiency = Math.tanh(netGain / (0.05 * sumInsured));
      const utilityScore = Number(
        (
          0.30 * item.semanticAlignment +
          0.45 * normDelta +
          0.25 * Math.max(0, costEfficiency)
        ).toFixed(4)
      );
      return { ...item, utilityScore };
    })
    .sort((a, b) => b.utilityScore - a.utilityScore);

  // Combined impact of top-3 countermeasures for dashboard preview
  const topIds = ranked.slice(0, 3).map((r) => r.id);
  const topBundleSummary = simulateCountermeasureBundle({
    threats,
    selectedIds: topIds,
    policyType,
    obfuscationIndex,
    policyContext,
    baselineSimulation
  });

  return {
    countermeasures: ranked,
    topBundleSummary
  };
}

/**
 * Interactive bundle simulator for POST /api/simulate-bundle (<20ms local execution).
 * Supports both per-card scoped keys ("threatId::mitigationId") and policy-wide IDs ("mitigationId").
 */
function simulateCountermeasureBundle({
  threats,
  selectedIds = [],
  policyType = 'health',
  obfuscationIndex = 0.45,
  policyContext = {},
  baselineSimulation
}) {
  const sumInsured = Math.max(50000, Number(policyContext.sumInsured) || 500000);
  const catalogById = new Map(mitigationsCatalog.map((m) => [m.id, m]));

  let bundledThreats = cloneThreats(threats);
  const billedMitigationIds = new Set();
  let totalAnnualCostInr = 0;

  for (const rawKey of selectedIds) {
    const keyStr = String(rawKey);
    let targetThreatId = null;
    let mitigationId = keyStr;

    if (keyStr.includes('::')) {
      const [tPart, mPart] = keyStr.split('::');
      targetThreatId = Number(tPart);
      mitigationId = mPart;
    }

    const mit = catalogById.get(mitigationId);
    if (!mit) continue;

    bundledThreats = applyMitigationToThreats(bundledThreats, mit, targetThreatId);

    // Charge each unique paid rider at most once even if applied across multiple clauses
    if (!billedMitigationIds.has(mit.id)) {
      billedMitigationIds.add(mit.id);
      totalAnnualCostInr += Math.round(mit.annualCostRatio * sumInsured + (mit.fixedCostInr || 0));
    }
  }

  const sim = runMonteCarloEngine({
    threats: bundledThreats,
    policyType,
    obfuscationIndex,
    policyContext,
    iterations: 10000
  });

  return {
    selectedIds,
    totalAnnualCostInr,
    mitigatedTevScore: sim.tevScore,
    deltaTevPoints: Math.max(0, sim.tevScore - baselineSimulation.tevScore),
    deltaTevRaw: Number(Math.max(0, sim.rawTev - baselineSimulation.rawTev).toFixed(2)),
    expectedSalvageInr: sim.expectedSalvageInr,
    expectedSalvageGainInr: Math.max(
      0,
      sim.expectedSalvageInr - baselineSimulation.expectedSalvageInr
    ),
    cvar95Inr: sim.cvar95Inr,
    cvar95ReductionInr: Math.max(0, baselineSimulation.cvar95Inr - sim.cvar95Inr),
    mitigatedRiskCurve: sim.riskCurve
  };
}

module.exports = {
  recommendCountermeasures,
  simulateCountermeasureBundle
};