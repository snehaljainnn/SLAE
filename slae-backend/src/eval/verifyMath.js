const { runMonteCarloEngine } = require('../engine/monteCarlo');

const clean = runMonteCarloEngine({
  threats: [],
  obfuscationIndex: 0,
  policyContext: { sumInsured: 500000 }
});

const copay20 = runMonteCarloEngine({
  threats: [
    {
      clauseCategory: 'copay',
      actuarialParams: {
        haircutModel: 'percentage_copay',
        parameterValue: 0.20,
        triggerProbability: 1.0
      }
    }
  ],
  obfuscationIndex: 0,
  policyContext: { sumInsured: 500000 }
});

const totalDeny = runMonteCarloEngine({
  threats: [
    {
      clauseCategory: 'other_exclusion',
      actuarialParams: {
        haircutModel: 'administrative_denial',
        parameterValue: 1.0,
        triggerProbability: 1.0
      }
    }
  ],
  obfuscationIndex: 0,
  policyContext: { sumInsured: 500000 }
});

console.log({
  cleanSRR: clean.meanSalvageRatio,
  copay20SRR: copay20.meanSalvageRatio,
  totalDenySRR: totalDeny.meanSalvageRatio
});