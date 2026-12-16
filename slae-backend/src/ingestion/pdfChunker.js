const natural = require('natural');
const { embedTexts, cosineSimilarity } = require('../llm/router');

const RISK_QUERIES = [
  'pre-existing disease waiting period 36 months 48 months exclusions moratorium',
  'room rent limit ICU charges proportionate deduction sub-limit capping',
  'co-payment percentage deductible compulsory excess cost sharing out of pocket',
  'specific disease waiting period 24 months cataract hernia knee replacement 30 days initial waiting',
  'non-medical expenses list I consumables permanent exclusions claim intimation deadline',
  'surrender penalty depreciation deduction annuity lock-in bonus forfeiture cancellation'
];

const RISK_KEYWORDS = [
  'waiting period',
  'pre-existing',
  'excluded',
  'exclusion',
  'co-pay',
  'copay',
  'co-payment',
  'room rent',
  'proportionate',
  'sub-limit',
  'sublimit',
  'deductible',
  'excess',
  'moratorium',
  'depreciation',
  'surrender',
  'forfeiture',
  'intimation',
  'non-payable',
  'list i',
  'instalment',
  'grace period',
  'capping'
];

/**
 * Extracts per-page text using pdfjs-dist and splits into overlapping legal-aware chunks.
 */
async function extractAndChunkPolicy(pdfBuffer, { chunkSize = 1400, overlap = 220 } = {}) {
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const data = new Uint8Array(pdfBuffer);

  const loadingTask = pdfjsLib.getDocument({
    data,
    useSystemFonts: true,
    disableFontFace: true,
    verbosity: 0
  });

  const pdfDoc = await loadingTask.promise;
  const numPages = pdfDoc.numPages;
  const pageTexts = [];
  const chunks = [];
  let chunkId = 1;

  for (let p = 1; p <= numPages; p++) {
    const page = await pdfDoc.getPage(p);
    const content = await page.getTextContent();
    const rawPageText = content.items
      .map((item) => (typeof item.str === 'string' ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!rawPageText) continue;
    pageTexts.push(rawPageText);

    // Slice each page into overlapping chunks while preserving exact pageNumber
    let start = 0;
    while (start < rawPageText.length) {
      const end = Math.min(rawPageText.length, start + chunkSize);
      const slice = rawPageText.slice(start, end).trim();
      if (slice.length >= 60) {
        chunks.push({
          chunkId: chunkId++,
          pageNumber: p,
          text: slice
        });
      }
      if (end >= rawPageText.length) break;
      start = Math.max(0, end - overlap);
    }
  }

  return {
    fullText: pageTexts.join('\n\n'),
    numPages,
    chunks
  };
}

/**
 * Hybrid Lexical (TF-IDF + risk keywords) + Dense Vector (gemini-embedding-2) retrieval
 * with per-page diversity capping (MAX_CHUNKS_PER_PAGE = 2) so the entire PDF is covered.
 */
async function retrieveRiskChunks(chunks, { topK = 14 } = {}) {
  if (!Array.isArray(chunks) || chunks.length === 0) return [];
  if (chunks.length <= topK) {
    return chunks.map((c) => ({ ...c, retrievalScore: 1.0 }));
  }

  // 1. Lexical TF-IDF + Risk Keyword Scoring
  const tfidf = new natural.TfIdf();
  chunks.forEach((c) => tfidf.addDocument(c.text.toLowerCase()));

  const lexicalRaw = chunks.map((chunk, idx) => {
    const lower = chunk.text.toLowerCase();
    let score = 0;
    for (const kw of RISK_KEYWORDS) {
      if (lower.includes(kw)) score += 1.5;
      score += tfidf.tfidf(kw, idx) * 0.4;
    }
    return score;
  });

  const maxLex = Math.max(...lexicalRaw, 1e-6);
  const lexicalNorm = lexicalRaw.map((s) => s / maxLex);

  // 2. Dense Embedding Scoring via gemini-embedding-2 (graceful fallback to lexical-only on error)
  let denseNorm = new Array(chunks.length).fill(0);
  let useDense = false;

  try {
    const queryVecs = await embedTexts(RISK_QUERIES);
    const chunkVecs = await embedTexts(chunks.map((c) => c.text.slice(0, 1200)));

    if (queryVecs.length > 0 && chunkVecs.length === chunks.length) {
      const denseRaw = chunkVecs.map((cVec) => {
        let best = 0;
        for (const qVec of queryVecs) {
          best = Math.max(best, cosineSimilarity(cVec, qVec));
        }
        return Math.max(0, best);
      });
      const maxDense = Math.max(...denseRaw, 1e-6);
      denseNorm = denseRaw.map((s) => s / maxDense);
      useDense = true;
    }
  } catch (err) {
    console.warn('[SLAE Chunker] Embedding step skipped — using lexical TF-IDF:', err.message);
  }

  // 3. Combine Scores (0.55 Dense + 0.45 Lexical when embeddings succeed)
  const scoredChunks = chunks.map((chunk, idx) => {
    const combined = useDense
      ? 0.55 * denseNorm[idx] + 0.45 * lexicalNorm[idx]
      : lexicalNorm[idx];
    return {
      ...chunk,
      retrievalScore: Number(combined.toFixed(4))
    };
  });

  // 4. Page-Diversity Capping (max 2 chunks per page) so clauses span the full PDF
  const scoredSorted = [...scoredChunks].sort((a, b) => b.retrievalScore - a.retrievalScore);
  const selected = [];
  const pageCounts = new Map();
  const MAX_CHUNKS_PER_PAGE = 2;

  for (const chunk of scoredSorted) {
    if (selected.length >= topK) break;
    const count = pageCounts.get(chunk.pageNumber) || 0;
    if (count >= MAX_CHUNKS_PER_PAGE) continue;
    selected.push(chunk);
    pageCounts.set(chunk.pageNumber, count + 1);
  }

  // Fill remaining slots if a short PDF had fewer unique pages
  if (selected.length < topK) {
    const chosenIds = new Set(selected.map((c) => c.chunkId));
    for (const chunk of scoredSorted) {
      if (selected.length >= topK) break;
      if (!chosenIds.has(chunk.chunkId)) {
        selected.push(chunk);
        chosenIds.add(chunk.chunkId);
      }
    }
  }

  // 5. Return in natural reading order (Page 1 -> Page N)
  return selected.sort((a, b) => a.pageNumber - b.pageNumber || a.chunkId - b.chunkId);
}

module.exports = {
  extractAndChunkPolicy,
  retrieveRiskChunks
};