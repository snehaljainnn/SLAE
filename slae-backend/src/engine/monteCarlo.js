// Fixed actuarial trigger priors by clause category
const CATEGORY_TRIGGER_PRIORS = {
  room_rent_sublimit: 0.42,
  copay: 0.65,
  ped_waiting_period: 0.40,
  initial_waiting_period: 0.15,
  specific_disease_waiting: 0.28,
  disease_sublimit: 0.30,
  deductible_excess: 0.55,
  depreciation_cap: 0.50,
  surrender_penalty: 0.25,
  annuity_lockin: 0.35,
  bonus_forfeiture: 0.25,
  permanent_exclusion: 0.18,
  claim_intimation_trap: 0.20,
  other_exclusion: 0.22
};

function getEvaluationHorizons(tenureYears = 5) {
  const t = Number(tenureYears) || 5;
  if (t <= 1) {
    return [
      { label: 'Month 1', yearNum: 1, elapsedMonths: 0.5 },
      { label: 'Month 3', yearNum: 1, elapsedMonths: 3 },
      { label: 'Month 6', yearNum: 1, elapsedMonths: 6 },
      { label: 'Month 12', yearNum: 1, elapsedMonths: 12 }
    ];
  }
  if (t <= 3) {
    return [1, 2, 3].map((y) => ({ label: `Year ${y}`, yearNum: y, elapsedMonths: y * 12 - 6 }));
  }
  if (t <= 5) {
    return [1, 2, 3, 4, 5].map((y) => ({ label: `Year ${y}`, yearNum: y, elapsedMonths: y * 12 - 6 }));
  }
  if (t <= 10) {
    return [1, 2, 3, 4, 5, 7, 10].map((y) => ({ label: `Year ${y}`, yearNum: y, elapsedMonths: y * 12 - 6 }));
  }
  return [1, 2, 3, 4, 5, 10, 20].map((y) => ({ label: `Year ${y}`, yearNum: y, elapsedMonths: y * 12 - 6 }));
}

function createSeededRng(seed = 202612) {
  let state = seed >>> 0;
  return function next() {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleStandardNormal(rng) {
  const u1 = Math.max(1e-12, rng());
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

function getActuarialCalibration(policyType, sumInsured, policyContext = {}) {
  const age = Number(policyContext.policyAgeYears) || 35;
  const hasPed = Boolean(policyContext.hasPed);
  const ageMultiplier = age >= 55 ? 1.45 : age >= 45 ? 1.2 : 1.0;
  const pedMultiplier = hasPed ? 1.35 : 1.0;

  switch (policyType) {
    case 'health':
      return {
        baseLambda: Math.min(0.45, 0.11 * ageMultiplier * pedMultiplier),
        annualTrend: 0.015,
        severityMedianRatio: 0.34,
        sigma: 0.72
      };
    case 'motor':
      return {
        baseLambda: 0.16,
        annualTrend: 0.0,
        severityMedianRatio: 0.18,
        sigma: 0.65
      };
    case 'agriculture_equipment':
      return {
        baseLambda: 0.14,
        annualTrend: 0.01,
        severityMedianRatio: 0.42,
        sigma: 0.60
      };
    case 'life_pension':
      return {
        baseLambda: 0.08,
        annualTrend: 0.02,
        severityMedianRatio: 0.55,
        sigma: 0.50
      };
    default:
      return {
        baseLambda: 0.12,
        annualTrend: 0.01,
        severityMedianRatio: 0.30,
        sigma: 0.65
      };
  }
}

function evaluateClausePayout(grossLoss, sumInsured, yearNum, elapsedMonths, threats, rng, hasPed = false) {
  const benchmarkLoss = Math.min(grossLoss, sumInsured);
  let payout = benchmarkLoss;

  for (const threat of threats) {
    if (payout <= 0) break;
    const params = threat.actuarialParams || {};
    if (params.mitigatedCompletely) continue;

    const model = params.haircutModel;
    const val = Number(params.parameterValue) || 0;
    const pTrig =
      params.triggerProbability !== undefined && params.triggerProbability !== null
        ? Math.max(0, Math.min(1, Number(params.triggerProbability)))
        : (CATEGORY_TRIGGER_PRIORS[threat.clauseCategory] ?? 0.25);

    let effectiveTrig = pTrig;
    if (threat.clauseCategory === 'ped_waiting_period') {
      effectiveTrig = hasPed ? Math.min(0.85, pTrig * 1.45) : pTrig * 0.15;
    }

    if (rng() > effectiveTrig) continue;

    switch (model) {
      case 'temporal_denial': {
        const isMoratorium =
          val >= 60 || /moratorium/i.test(`${threat.clause} ${threat.EN?.name || ''}`);
        if (isMoratorium) {
          if (yearNum <= 5 && rng() < 0.35) payout = 0;
        } else {
          const waitMonths = val > 0 ? val : 24;
          if (elapsedMonths < waitMonths) payout = 0;
        }
        break;
      }

      case 'proportional_deduction': {
        const roomCapRatio = val > 0 && val < 0.25 ? val : 0.01;
        const allowedDailyRoom = roomCapRatio * sumInsured;
        const impliedDailyRoom = (0.22 * grossLoss) / 4;
        if (impliedDailyRoom > allowedDailyRoom && allowedDailyRoom > 0) {
          const propFactor = Math.max(0.35, allowedDailyRoom / impliedDailyRoom);
          payout *= propFactor;
        }
        break;
      }

      case 'percentage_copay': {
        const copayRate = val > 1 ? val / 100 : val > 0 ? val : 0.20;
        payout *= Math.max(0, 1 - Math.min(0.85, copayRate));
        break;
      }

      case 'fixed_deductible': {
        const deductible =
          val > 0 && val < 1 ? val * sumInsured : val >= 1 ? val : 0.02 * sumInsured;
        payout = Math.max(0, payout - deductible);
        break;
      }

      case 'sublimit_cap': {
        const cap =
          val > 0 && val <= 1 ? val * sumInsured : val > 1 ? val : 0.30 * sumInsured;
        payout = Math.min(payout, cap);
        break;
      }

      case 'linear_depreciation': {
        const annualDep = val > 1 ? val / 100 : val > 0 ? val : 0.10;
        const cumDep = Math.min(0.75, annualDep * yearNum);
        payout *= Math.max(0.25, 1 - cumDep);
        break;
      }

      case 'surrender_haircut': {
        const basePenalty = val > 1 ? val / 100 : val > 0 ? val : 0.30;
        const decayedPenalty = basePenalty * Math.exp(-0.22 * (yearNum - 1));
        payout *= Math.max(0.15, 1 - decayedPenalty);
        break;
      }

      case 'administrative_denial':
      default: {
        const disallowance = val > 1 ? val / 100 : val > 0 ? val : 0.12;
        payout *= Math.max(0.20, 1 - Math.min(0.80, disallowance));
        break;
      }
    }
  }

  return Math.max(0, Math.min(sumInsured, payout));
}

function runMonteCarloEngine({
  threats = [],
  policyType = 'health',
  obfuscationIndex = 0.45,
  policyContext = {},
  iterations = 10000,
  gamma = 0.15,
  seed = 202612
}) {
  const sumInsured = Math.max(50000, Number(policyContext.sumInsured) || 500000);
  const policyTenureYears = Number(policyContext.policyTenureYears) || 5;
  const horizons = getEvaluationHorizons(policyTenureYears);

  const calib = getActuarialCalibration(policyType, sumInsured, policyContext);
  const mu = Math.log(sumInsured * calib.severityMedianRatio);
  const sigma = calib.sigma;

  const rng = createSeededRng(seed);
  const riskCurve = [];
  const shortfalls = [];

  let sumSrr = 0;
  let totalBenchmarkPaid = 0;
  let totalActualPaid = 0;
  let totalClaimEvents = 0;

  for (const h of horizons) {
    const lambdaT = Math.min(0.75, calib.baseLambda * (1 + calib.annualTrend * (h.yearNum - 1)));
    let yearBenchmarkSum = 0;
    let yearPayoutSum = 0;

    for (let i = 0; i < iterations; i++) {
      const triggerDraw = rng();
      const z = sampleStandardNormal(rng);
      const grossLoss = Math.exp(mu + sigma * z);
      const benchmark = Math.min(grossLoss, sumInsured);

      if (triggerDraw < lambdaT) {
        const realizedPayout = evaluateClausePayout(
          grossLoss,
          sumInsured,
          h.yearNum,
          h.elapsedMonths,
          threats,
          rng,
          Boolean(policyContext.hasPed)
        );
        yearBenchmarkSum += benchmark;
        yearPayoutSum += realizedPayout;
        totalClaimEvents += 1;

        if (i % 5 === 0) {
          shortfalls.push(Math.max(0, benchmark - realizedPayout));
        }
      } else {
        rng();
      }
    }

    const srrT = yearBenchmarkSum > 0 ? yearPayoutSum / yearBenchmarkSum : 1.0;
    sumSrr += srrT;
    totalBenchmarkPaid += yearBenchmarkSum;
    totalActualPaid += yearPayoutSum;

    const effectiveRetention = srrT * (1 - gamma * obfuscationIndex);
    const yearRiskPct = Math.round(Math.max(0, Math.min(100, (1 - effectiveRetention) * 100)));

    riskCurve.push({
      year: h.label,
      risk: yearRiskPct,
      salvageRatio: Number((srrT * 100).toFixed(1))
    });
  }

  const meanSrr = sumSrr / horizons.length;
  const rawTev = 100 * (1 - gamma * obfuscationIndex) * meanSrr;
  const tevScore = Math.round(Math.max(5, Math.min(99, rawTev)));

  const avgBenchmarkPerClaim =
    totalClaimEvents > 0 ? totalBenchmarkPaid / totalClaimEvents : sumInsured * 0.34;
  const avgRealizedPerClaim =
    totalClaimEvents > 0 ? totalActualPaid / totalClaimEvents : avgBenchmarkPerClaim;

  shortfalls.sort((a, b) => a - b);
  const varIndex = Math.floor(0.95 * shortfalls.length);
  const tailSlice = shortfalls.slice(varIndex);
  const cvar95Inr =
    tailSlice.length > 0
      ? Math.round(tailSlice.reduce((acc, v) => acc + v, 0) / tailSlice.length)
      : 0;

  return {
    tevScore,
    rawTev: Number(rawTev.toFixed(2)),
    meanSalvageRatio: Number((meanSrr * 100).toFixed(2)),
    expectedClaimBenchmarkInr: Math.round(avgBenchmarkPerClaim),
    expectedSalvageInr: Math.round(avgRealizedPerClaim),
    cvar95Inr,
    sumInsured,
    policyTenureYears,
    riskCurve
  };
}

module.exports = { runMonteCarloEngine };