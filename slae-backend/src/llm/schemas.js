const { z } = require('zod');

const ALLOWED_POLICY_TYPES = [
  'health',
  'life_pension',
  'motor',
  'agriculture_equipment',
  'other'
];

const ALLOWED_CLAUSE_CATEGORIES = [
  'room_rent_sublimit',
  'copay',
  'ped_waiting_period',
  'specific_disease_waiting',
  'disease_sublimit',
  'deductible_excess',
  'depreciation_cap',
  'surrender_penalty',
  'annuity_lockin',
  'bonus_forfeiture',
  'permanent_exclusion',
  'claim_intimation_trap',
  'initial_waiting_period',
  'other_exclusion'
];

const ALLOWED_HAIRCUT_MODELS = [
  'proportional_deduction',
  'percentage_copay',
  'fixed_deductible',
  'sublimit_cap',
  'temporal_denial',
  'linear_depreciation',
  'surrender_haircut',
  'administrative_denial'
];

// Deterministic actuarial priors stamped at extraction time so LLM randomness cannot skew TEV
const CATEGORY_TRIGGER_PRIORS = {
  room_rent_sublimit: 0.42,
  copay: 0.65,
  ped_waiting_period: 0.40,
  specific_disease_waiting: 0.28,
  disease_sublimit: 0.30,
  deductible_excess: 0.55,
  depreciation_cap: 0.50,
  surrender_penalty: 0.25,
  annuity_lockin: 0.35,
  bonus_forfeiture: 0.25,
  permanent_exclusion: 0.18,
  claim_intimation_trap: 0.20,
  initial_waiting_period: 0.15,
  other_exclusion: 0.22
};

const PolicyTypeEnum = z.preprocess((val) => {
  if (typeof val !== 'string') return 'other';
  const lower = val.toLowerCase().trim();
  if (ALLOWED_POLICY_TYPES.includes(lower)) return lower;
  if (lower.includes('health') || lower.includes('mediclaim') || lower.includes('medical')) return 'health';
  if (lower.includes('life') || lower.includes('pension') || lower.includes('annuity')) return 'life_pension';
  if (lower.includes('motor') || lower.includes('car') || lower.includes('wheeler') || lower.includes('vehicle')) return 'motor';
  if (lower.includes('agri') || lower.includes('pump') || lower.includes('kisan') || lower.includes('crop')) return 'agriculture_equipment';
  return 'other';
}, z.enum(ALLOWED_POLICY_TYPES));

const SeverityEnum = z.preprocess((val) => {
  if (typeof val !== 'string') return 'Medium';
  const lower = val.toLowerCase().trim();
  if (lower.includes('high')) return 'High';
  if (lower.includes('low')) return 'Low';
  return 'Medium';
}, z.enum(['High', 'Medium', 'Low']));

const ClauseCategoryEnum = z.preprocess((val) => {
  if (typeof val !== 'string') return 'other_exclusion';
  const normalized = val.toLowerCase().trim().replace(/[\s-]+/g, '_');
  return ALLOWED_CLAUSE_CATEGORIES.includes(normalized) ? normalized : 'other_exclusion';
}, z.enum(ALLOWED_CLAUSE_CATEGORIES));

const HaircutModelEnum = z.preprocess((val) => {
  if (typeof val !== 'string') return 'administrative_denial';
  const normalized = val.toLowerCase().trim().replace(/[\s-]+/g, '_');
  return ALLOWED_HAIRCUT_MODELS.includes(normalized) ? normalized : 'administrative_denial';
}, z.enum(ALLOWED_HAIRCUT_MODELS));

const ExtractedThreatSchema = z.object({
  id: z.coerce.number().int().positive(),
  clause: z.string().min(2),
  clauseCategory: ClauseCategoryEnum,
  pageNumber: z.coerce.number().int().min(1),
  verbatimQuote: z.string().min(15),
  severity: SeverityEnum,
  actuarialParams: z.object({
    haircutModel: HaircutModelEnum,
    parameterValue: z.coerce.number().min(0),
    maxCap: z.coerce.number().min(0).optional().default(0),
    triggerProbability: z.coerce.number().min(0.01).max(1)
  }),
  EN: z.object({
    name: z.string().min(3),
    severity: SeverityEnum,
    tagExplanation: z.string().min(10),
    laymanTranslation: z.string().min(15),
    action: z.string().min(10)
  })
});

const PolicyExtractionSchema = z.preprocess((raw) => {
  if (!raw || typeof raw !== 'object') return raw;

  const cleanedThreats = Array.isArray(raw.threats)
    ? raw.threats
        .filter((t) => t && typeof t === 'object' && typeof t.verbatimQuote === 'string' && t.verbatimQuote.length >= 15)
        .map((t, idx) => {
          const enObj = t.EN && typeof t.EN === 'object' ? t.EN : {};
          const rawParams = t.actuarialParams && typeof t.actuarialParams === 'object' ? t.actuarialParams : {};
          const combinedText = `${t.clause || ''} ${enObj.name || ''} ${t.verbatimQuote || ''}`.toLowerCase();

          const rawCat = typeof t.clauseCategory === 'string'
            ? t.clauseCategory.toLowerCase().trim().replace(/[\s-]+/g, '_')
            : 'other_exclusion';
          let category = ALLOWED_CLAUSE_CATEGORIES.includes(rawCat) ? rawCat : 'other_exclusion';

          // Prevent 30-day initial waiting periods from being misclassified as PED waiting periods
          if (/30\s*days?|first[\s-]month/.test(combinedText) && /initial|commencement|first\s*(30|month)/.test(combinedText)) {
  category = 'initial_waiting_period';
}

          return {
            ...t,
            id: idx + 1,
            clauseCategory: category,
            actuarialParams: {
              haircutModel: rawParams.haircutModel || 'administrative_denial',
              parameterValue: rawParams.parameterValue ?? 0,
              maxCap: rawParams.maxCap ?? 0,
              triggerProbability: CATEGORY_TRIGGER_PRIORS[category] ?? 0.25
            },
            EN: {
              name: enObj.name || t.clause || 'Policy Restriction',
              severity: enObj.severity || t.severity || 'Medium',
              tagExplanation: enObj.tagExplanation || 'This clause places a condition or limit on claim payouts.',
              laymanTranslation: enObj.laymanTranslation || 'This rule can reduce or delay how much the insurer pays on a claim.',
              action: enObj.action || 'Check this condition carefully before making a claim or renewing.'
            }
          };
        })
    : [];

  return { ...raw, threats: cleanedThreats };
}, z.object({
  policyType: PolicyTypeEnum,
  insurerName: z.string().default('Unknown Insurer'),
  threats: z.array(ExtractedThreatSchema).min(1).max(12)
}));

const TranslatedThreatItemSchema = z.object({
  id: z.coerce.number().int(),
  name: z.string(),
  severity: z.string(),
  tagExplanation: z.string(),
  laymanTranslation: z.string(),
  action: z.string()
});

const TranslationPayloadSchema = z.object({
  threats: z.array(TranslatedThreatItemSchema),
  countermeasures: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        description: z.string(),
        executionStep: z.string()
      })
    )
    .default([])
});

module.exports = {
  PolicyTypeEnum,
  SeverityEnum,
  ClauseCategoryEnum,
  HaircutModelEnum,
  ExtractedThreatSchema,
  PolicyExtractionSchema,
  TranslatedThreatItemSchema,
  TranslationPayloadSchema
};