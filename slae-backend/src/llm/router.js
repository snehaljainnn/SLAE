const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { timeout: 25000 }
});

const EXTRACTION_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen'];
const TRANSLATION_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
const EMBEDDING_MODEL = 'gemini-embedding-2';

const GROQ_BASE_URL = ['https:/', 'api.groq.com', 'openai', 'v1'].join('/');
let cachedGroqModel = null;

function cleanJsonString(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

async function resolveGroqModel(apiKey) {
  if (cachedGroqModel) return cachedGroqModel;

  const res = await fetch(`${GROQ_BASE_URL}/models`, {
    headers: { Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(5000)
  });

  if (!res.ok) {
    throw new Error(`Groq models lookup HTTP ${res.status}`);
  }

  const payload = await res.json();
  const ids = (payload.data || []).map((m) => m.id);

  const chatModels = ids.filter(
    (id) => !/whisper|guard|tts|embed|vision/i.test(id)
  );

  const preferredOrder = [
    /llama-3\.3-70b/i,
    /gpt-oss-120b/i,
    /qwen.*32b/i,
    /llama-3\.1-8b/i,
    /gemma/i
  ];

  for (const pattern of preferredOrder) {
    const match = chatModels.find((id) => pattern.test(id));
    if (match) {
      cachedGroqModel = match;
      return cachedGroqModel;
    }
  }

  if (chatModels.length > 0) {
    cachedGroqModel = chatModels[0];
    return cachedGroqModel;
  }

  throw new Error('No active chat models available on this Groq API key');
}

async function callSingleGemini(model, systemInstruction, contents, schema, temperature, timeoutMs = 25000) {
  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      temperature,
      abortSignal: AbortSignal.timeout(timeoutMs)
    }
  });
  const parsed = JSON.parse(cleanJsonString(response.text));
  const validated = schema.parse(parsed);
  return { data: validated, meta: { modelUsed: model, attempt: 1 } };
}

async function callGroq(systemInstruction, contents, schema, temperature = 0.1, timeoutMs = 20000) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY not configured');

  const modelId = await resolveGroqModel(apiKey);

  const res = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: 'POST',
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: modelId,
      temperature,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: contents }
      ]
    })
  });

  if (!res.ok) {
    throw new Error(`Groq HTTP ${res.status}: ${(await res.text()).slice(0, 140)}`);
  }
  const json = await res.json();
  const raw = json.choices?.[0]?.message?.content || '';
  const validated = schema.parse(JSON.parse(cleanJsonString(raw)));
  return { data: validated, meta: { modelUsed: `groq/${modelId}`, attempt: 1 } };
}

async function generateStructuredJSON({
  systemInstruction,
  contents,
  schema,
  tier = 'extraction',
  fallbackFn = null
}) {
  const models = tier === 'translation' ? TRANSLATION_MODELS : EXTRACTION_MODELS;
  const temperature = tier === 'translation' ? 0.2 : 0.1;
  const primaryModel = models[0];
  const wakeGroq = new AbortController();

  const geminiRacer = callSingleGemini(
    primaryModel,
    systemInstruction,
    contents,
    schema,
    temperature,
    25000
  ).catch((err) => {
    wakeGroq.abort();
    console.warn(`[SLAE Router] ${primaryModel} fast-failed: ${err.message.slice(0, 100)}`);
    throw err;
  });

  const racers = [geminiRacer];

  if (process.env.GROQ_API_KEY) {
    const groqRacer = (async () => {
      await new Promise((resolve) => {
        if (wakeGroq.signal.aborted) return resolve();
        const timer = setTimeout(resolve, 3500);
        wakeGroq.signal.addEventListener(
          'abort',
          () => {
            clearTimeout(timer);
            resolve();
          },
          { once: true }
        );
      });
      return callGroq(systemInstruction, contents, schema, temperature, 20000);
    })().catch((err) => {
      console.warn(`[SLAE Router] Groq hedged branch failed: ${err.message.slice(0, 120)}`);
      throw err;
    });
    racers.push(groqRacer);
  }

  try {
    return await Promise.any(racers);
  } catch {
    for (const backupModel of models.slice(1)) {
      try {
        return await callSingleGemini(backupModel, systemInstruction, contents, schema, temperature, 22000);
      } catch (err) {
        console.warn(`[SLAE Router] ${backupModel} failed: ${err.message.slice(0, 100)}`);
      }
    }
  }

  if (typeof fallbackFn === 'function') {
    console.warn('[SLAE Router] Using deterministic document extractor backstop.');
    return {
      data: schema.parse(fallbackFn()),
      meta: { modelUsed: 'deterministic-nlp-extractor', attempt: 1 }
    };
  }

  throw new Error('All LLM and deterministic extraction tiers failed.');
}

async function embedTexts(texts) {
  if (!Array.isArray(texts) || texts.length === 0) return [];
  const vectors = [];
  const BATCH_SIZE = 12;

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const response = await ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: batch,
      config: { abortSignal: AbortSignal.timeout(12000) }
    });

    if (Array.isArray(response.embeddings)) {
      for (const emb of response.embeddings) vectors.push(emb.values);
    } else if (response.embedding?.values) {
      vectors.push(response.embedding.values);
    }
  }
  return vectors;
}

function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  return normA === 0 || normB === 0 ? 0 : dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

module.exports = {
  generateStructuredJSON,
  embedTexts,
  cosineSimilarity
};