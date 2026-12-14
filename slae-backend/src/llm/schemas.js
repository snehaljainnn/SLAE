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
    /**
     * Normalized numeric parameter matching haircutModel:
     * - proportional_deduction: room cap ratio of SI (e.g., 0.01 for 1% SI/day)
     * - percentage_copay / surrender_haircut: fraction in [0, 1] (e.g., 0.20 for 20%)
     * - fixed_deductible / sublimit_cap: amount in INR (or fraction <= 1 of SI)
     * - temporal_denial: waiting period in months (e.g., 36)
     * - linear_depreciation: annual rate in [0, 1] (e.g., 0.10)
     * - administrative_denial: estimated denial probability in [0, 1]
     */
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

const PolicyExtractionSchema = z.object({
  policyType: PolicyTypeEnum,
  insurerName: z.string().default('Unknown Insurer'),
  threats: z.array(ExtractedThreatSchema).min(1).max(12)
});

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