const CONDITIONAL_CUES = [
  'subject to',
  'provided that',
  'notwithstanding',
  'except as',
  'save and except',
  'proportionate',
  'sub-limit',
  'sublimit',
  'co-payment',
  'copayment',
  'deductible',
  'waiting period',
  'pre-existing',
  'excluded',
  'forfeiture',
  'depreciation',
  'moratorium',
  'indemnity',
  'hereinbefore',
  'hereinafter',
  'whereby',
  'whereas'
];

function countSyllables(word) {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

function clip(val, min = 0, max = 1) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Computes Equation 1: Linguistic Obfuscation Index O(D) in [0, 1].
 */
function analyzePolicyStylometry(fullText) {
  const cleanText = (fullText || '').replace(/\s+/g, ' ').trim();
  const sentences = cleanText
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 3);

  const words = cleanText.match(/[A-Za-z]+/g) || ['policy'];
  const totalWords = Math.max(1, words.length);
  const totalSentences = Math.max(1, sentences.length);

  let totalSyllables = 0;
  for (const w of words) {
    totalSyllables += countSyllables(w);
  }

  const meanSentenceLength = totalWords / totalSentences;
  const syllablesPerWord = totalSyllables / totalWords;

  // Kincaid et al. (1975) Flesch-Kincaid Grade Level
  const fkgl = Math.max(1, 0.39 * meanSentenceLength + 11.8 * syllablesPerWord - 15.59);

  // Conditional & exclusionary cue density per token
  const lowerText = cleanText.toLowerCase();
  let cueHits = 0;
  for (const cue of CONDITIONAL_CUES) {
    const escaped = cue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matches = lowerText.match(new RegExp(`\\b${escaped}\\b`, 'g'));
    if (matches) cueHits += matches.length;
  }
  const conditionalDensity = cueHits / totalWords;

  // Normalized sub-indices with weights (0.40, 0.35, 0.25)
  const normFkgl = clip((fkgl - 8) / 12, 0, 1);
  const normCond = clip(conditionalDensity / 0.04, 0, 1);
  const normLen = clip((meanSentenceLength - 15) / 25, 0, 1);

  const obfuscationIndex = Number((0.40 * normFkgl + 0.35 * normCond + 0.25 * normLen).toFixed(4));

  let readabilityTier = 'Moderate';
  if (obfuscationIndex >= 0.68) readabilityTier = 'High Legal Friction';
  else if (obfuscationIndex <= 0.38) readabilityTier = 'Clear / Accessible';

  return {
    obfuscationIndex,
    readabilityTier,
    fkglGrade: Number(fkgl.toFixed(2)),
    conditionalDensity: Number((conditionalDensity * 100).toFixed(2)), // expressed as % of tokens
    meanSentenceLength: Number(meanSentenceLength.toFixed(1)),
    totalWords,
    totalSentences
  };
}

module.exports = { analyzePolicyStylometry };