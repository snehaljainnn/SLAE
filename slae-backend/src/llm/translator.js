const crypto = require('crypto');
const { generateStructuredJSON } = require('./router');
const { TranslationPayloadSchema } = require('./schemas');

const LANGUAGE_LABELS = {
  HI: 'Hindi (Devanagari script, clear consumer-friendly Indian insurance terminology)',
  MR: 'Marathi (Devanagari script, clear consumer-friendly Indian insurance terminology)',
  GU: 'Gujarati (Gujarati script, clear consumer-friendly Indian insurance terminology)'
};

const translationCache = new Map();
const MAX_CACHE_ENTRIES = 100;

function getCacheKey(targetLang, threats, countermeasures) {
  const hash = crypto
    .createHash('sha256')
    .update(JSON.stringify({ targetLang, threats, countermeasures }))
    .digest('hex');
  return `${targetLang}:${hash}`;
}

/**
 * Translates English threat explanations and ranked countermeasures into HI, MR, or GU on demand.
 */
async function translateAnalysisPayload({ targetLang, threats = [], countermeasures = [] }) {
  const lang = String(targetLang || '').toUpperCase();
  if (!LANGUAGE_LABELS[lang]) {
    throw new Error(`Unsupported target language: ${targetLang}. Allowed: HI, MR, GU.`);
  }

  const cacheKey = getCacheKey(lang, threats, countermeasures);
  if (translationCache.has(cacheKey)) {
    return {
      ...translationCache.get(cacheKey),
      cached: true
    };
  }

  const sourcePayload = {
    threats: threats.map((t) => ({
      id: t.id,
      name: t.EN?.name || '',
      severity: t.EN?.severity || t.severity || 'Medium',
      tagExplanation: t.EN?.tagExplanation || '',
      laymanTranslation: t.EN?.laymanTranslation || '',
      action: t.EN?.action || ''
    })),
    countermeasures: countermeasures.map((c) => ({
      id: c.id,
      title: c.title || '',
      description: c.description || '',
      executionStep: c.executionStep || ''
    }))
  };

  const systemInstruction = `
You are an expert Indian financial and insurance translator specializing in ${LANGUAGE_LABELS[lang]}.
Translate all fields in the provided JSON object accurately while keeping exact IDs, numbers, percentages, and INR amounts intact.
Output strictly valid JSON with this exact schema:
{
  "threats": [
    {
      "id": 1,
      "name": "...",
      "severity": "...",
      "tagExplanation": "...",
      "laymanTranslation": "...",
      "action": "..."
    }
  ],
  "countermeasures": [
    {
      "id": "MIT_ID",
      "title": "...",
      "description": "...",
      "executionStep": "..."
    }
  ]
}
`;

  const { data, meta } = await generateStructuredJSON({
    systemInstruction,
    contents: `Translate this insurance analysis payload into ${lang}:\n\n${JSON.stringify(sourcePayload)}`,
    schema: TranslationPayloadSchema,
    tier: 'translation',
    fallbackFn: () => sourcePayload // Graceful English fallback if all translation endpoints are unreachable
  });

  const result = {
    targetLang: lang,
    threats: data.threats,
    countermeasures: data.countermeasures,
    modelUsed: meta.modelUsed
  };

  if (translationCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = translationCache.keys().next().value;
    translationCache.delete(oldestKey);
  }
  translationCache.set(cacheKey, result);

  return { ...result, cached: false };
}

module.exports = { translateAnalysisPayload };