const pdfParse = require('pdf-extraction');
const natural = require('natural');
const { embedTexts, cosineSimilarity } = require('../llm/router');

// Domain-grounded risk retrieval queries spanning Indian Health, Life, Motor & Agri policies
const RISK_QUERIES = [
  'exclusions permanent exclusions waiting period pre-existing disease PED 36 months 48 months moratorium',
  'room rent limit ICU charges proportionate deduction sub-limit capping disease wise limit',
  'co-payment copay deductible excess out of pocket percentage borne by insured',
  'surrender value surrender charge early exit paid-up forfeiture annuity lock-in free look cancellation',
  'depreciation limit salvage value total loss basis of indemnity underinsurance claim intimation timeline'
];

const SECTION_HEADER_REGEX =
  /\n(?=(?:SECTION|CLAUSE|PART|SCHEDULE|PROVISIONS?|EXCLUSIONS?|GENERAL EXCEPTIONS?|WAITING PERIOD|BENEFITS?)\s*[\dA-Z.\-:(]*)/i;

/**
 * Extracts full text from PDF buffer and splits into overlapping, section-aware chunks
 * with estimated page citations.
 */
async function extractAndChunkPolicy(pdfBuffer, { chunkSize = 1400, overlap = 220 } = {}) {
  const parsed = await pdfParse(pdfBuffer);
  const fullText = (parsed.text || '').replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim();
  const numPages = Math.max(1, Number(parsed.numpages) || Math.ceil(fullText.length / 2600));

  if (fullText.length < 100) {
    throw new Error('Extracted PDF text is empty or scanned-image only (OCR required).');
  }

  const rawSections = fullText.split(SECTION_HEADER_REGEX);
  const chunks = [];
  let charCursor = 0;

  for (const section of rawSections) {
    const cleanSection = section.trim();
    if (!cleanSection) continue;

    const sectionStart = fullText.indexOf(cleanSection, Math.max(0, charCursor - 50));
    const effectiveStart = sectionStart >= 0 ? sectionStart : charCursor;

    if (cleanSection.length <= chunkSize) {
      const pageNumber = Math.min(
        numPages,
        Math.max(1, Math.ceil(((effectiveStart + 1) / fullText.length) * numPages))
      );
      chunks.push({
        chunkId: chunks.length + 1,
        pageNumber,
        text: cleanSection
      });
    } else {
      let localOffset = 0;
      while (localOffset < cleanSection.length) {
        const slice = cleanSection.slice(localOffset, localOffset + chunkSize).trim();
        if (slice.length >= 80) {
          const absStart = effectiveStart + localOffset;
          const pageNumber = Math.min(
            numPages,
            Math.max(1, Math.ceil(((absStart + 1) / fullText.length) * numPages))
          );
          chunks.push({
            chunkId: chunks.length + 1,
            pageNumber,
            text: slice
          });
        }
        if (localOffset + chunkSize >= cleanSection.length) break;
        localOffset += chunkSize - overlap;
      }
    }

    charCursor = effectiveStart + cleanSection.length;
  }

  return { fullText, numPages, chunks };
}

/**
 * Hybrid Retriever (Lexical TF-IDF + Dense gemini-embedding-2 cosine similarity).
 * Returns top-K highest-risk chunks across the entire document, preserving order & page tags.
 */
async function retrieveRiskChunks(chunks, { topK = 14 } = {}) {
  if (chunks.length <= topK) {
    return chunks.map((c) => ({ ...c, retrievalScore: 1.0 }));
  }

  // 1. Lexical TF-IDF scoring via natural
  const tfidf = new natural.TfIdf();
  chunks.forEach((c) => tfidf.addDocument(c.text.toLowerCase()));

  const lexicalScores = new Array(chunks.length).fill(0);
  for (const query of RISK_QUERIES) {
    tfidf.tfidfs(query.toLowerCase(), (idx, measure) => {
      lexicalScores[idx] = Math.max(lexicalScores[idx], measure);
    });
  }
  const maxLex = Math.max(...lexicalScores, 1e-6);
  const normLex = lexicalScores.map((s) => s / maxLex);

  // 2. Dense semantic scoring via gemini-embedding-2 (with graceful fallback to lexical-only on quota spike)
  let normDense = new Array(chunks.length).fill(0);
  try {
    // Cap dense embedding to top 40 lexical candidates for ultra-fast free-tier latency
    const candidateIndices = normLex
      .map((score, idx) => ({ score, idx }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 40)
      .map((item) => item.idx);

    const queryVectors = await embedTexts(RISK_QUERIES);
    const chunkVectors = await embedTexts(candidateIndices.map((idx) => chunks[idx].text));

    candidateIndices.forEach((origIdx, pos) => {
      const cVec = chunkVectors[pos];
      let bestSim = 0;
      for (const qVec of queryVectors) {
        bestSim = Math.max(bestSim, cosineSimilarity(cVec, qVec));
      }
      normDense[origIdx] = bestSim;
    });
  } catch (err) {
    console.warn('[SLAE RAG] Embedding stage skipped (falling back to lexical TF-IDF):', err.message);
  }

  // 3. Hybrid fusion (0.45 Lexical + 0.55 Dense) + always retain chunk 1 (policy schedule/cover)
  const scored = chunks.map((chunk, idx) => {
    const denseActive = normDense[idx] > 0;
    const fused = denseActive
      ? 0.45 * normLex[idx] + 0.55 * normDense[idx]
      : normLex[idx];
    return {
      ...chunk,
      retrievalScore: Number((idx === 0 ? Math.max(fused, 0.99) : fused).toFixed(4))
    };
  });

  return scored
    .sort((a, b) => b.retrievalScore - a.retrievalScore)
    .slice(0, topK)
    .sort((a, b) => a.chunkId - b.chunkId);
}

module.exports = {
  extractAndChunkPolicy,
  retrieveRiskChunks
};