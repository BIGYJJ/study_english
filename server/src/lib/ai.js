import { config } from "../config.js";

// Simple Claude/OpenAI compatible wrapper
// Uses OpenAI SDK for both (OpenAI-compatible Anthropic endpoint, or direct OpenAI)

async function callClaude(systemPrompt, userMessage, signal) {
  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.anthropicApiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    }),
    signal,
  });

  if (!resp.ok) {
    const err = await resp.text();
    throw new Error(`Claude API error ${resp.status}: ${err}`);
  }

  const data = await resp.json();
  return data.content[0].text;
}

async function callOpenAI(systemPrompt, userMessage, signal) {
  const resp = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.openaiApiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      max_tokens: 1024,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
    }),
    signal,
  });

  if (!resp.ok) {
    const err = await resp.text();
    throw new Error(`OpenAI API error ${resp.status}: ${err}`);
  }

  const data = await resp.json();
  return data.choices[0].message.content;
}

/**
 * Safely parse JSON from AI response text.
 * Handles markdown code fences, whitespace, and malformed input.
 * Returns an error object instead of throwing.
 */
export function safeParseJSON(text) {
  if (!text || typeof text !== "string") {
    return { error: "AI 返回格式异常：响应为空" };
  }
  // Strip markdown code fences and whitespace
  let cleaned = text.replace(/```json|```/g, "").trim();
  if (!cleaned) {
    return { error: "AI 返回格式异常：内容为空" };
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    return { error: "AI 返回格式异常：无法解析 JSON" };
  }
}

async function callDeepSeek(systemPrompt, userMessage, signal) {
  const resp = await fetch(`${config.deepseekBaseUrl}/v1/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.deepseekApiKey,
    },
    body: JSON.stringify({
      model: config.deepseekModel,
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    }),
    signal,
  });

  if (!resp.ok) {
    const err = await resp.text();
    throw new Error(`DeepSeek API error ${resp.status}: ${err}`);
  }

  const data = await resp.json();
  return data.content[0].text;
}

async function callAI(systemPrompt, userMessage, signal) {
  if (config.aiProvider === "openai") {
    return callOpenAI(systemPrompt, userMessage, signal);
  }
  if (config.aiProvider === "deepseek") {
    return callDeepSeek(systemPrompt, userMessage, signal);
  }
  return callClaude(systemPrompt, userMessage, signal);
}

/**
 * Generate word explanation + mnemonic
 */
export async function explainWord(word, signal) {
  const system = `You are an English tutor for Chinese speakers. For a given English word, return a JSON object with:
- "definition_cn": Chinese definition (concise)
- "definition_en": English definition (concise)
- "pos": part of speech (e.g., "n.", "v.", "adj.")
- "mnemonic": a memory aid in Chinese (use sound-alikes, imagery, or character breakdown)
- "synonyms": array of 2-3 synonyms
- "antonyms": array of 1-2 antonyms (or empty array)

Return ONLY valid JSON, no markdown wrapping.`;

  const text = await callAI(system, `Word: ${word}`, signal);
  return safeParseJSON(text);
}
/**
 * Generate example sentences for a word.
 * Contract: always returns Array<{sentence: string, translation: string}>.
 * On failure (AI error, malformed JSON, etc.), returns empty array [].
 */
export async function generateExamples(word, count = 2, signal) {
  try {
    const system = `You are an English tutor. Generate example sentences for a given word.
Return a JSON array of objects, each with "sentence" (English) and "translation" (Chinese).
Sentences should be natural, varied in context, and at B1-B2 difficulty.
Return ONLY valid JSON array, no markdown wrapping.`;
    const text = await callAI(system, `Word: ${word}\nGenerate ${count} example sentences.`, signal);
    const parsed = safeParseJSON(text);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

/**
 * Generate a reading comprehension question
 */
export async function generateReadingQuestion(paragraph) {
  const system = `You are an English reading tutor. Based on the given paragraph, create 1 multiple-choice comprehension question.
Return a JSON object with:
- "question": the question text
- "options": array of 4 strings (A-D)
- "answer": index of correct option (0-3)
- "explanation": brief explanation in Chinese

Return ONLY valid JSON, no markdown wrapping.`;

  const text = await callAI(system, paragraph);
  return safeParseJSON(text);
}

/**
 * Provide writing feedback (multi-dimension)
 */
export async function reviewWriting(essay, topic = "") {
  const system = `You are an IELTS writing examiner. Review the given essay and return a JSON object with:
- "score": overall band score (0-9, one decimal)
- "scores": { "taskResponse": number, "coherence": number, "vocabulary": number, "grammar": number }
- "feedback": array of objects, each with { "type": "grammar"|"word-choice"|"structure"|"highlight", "line": string, "from": string (original), "to": string (correction), "explanation": string (in Chinese) }
- "summary": a brief overall comment in Chinese

Return ONLY valid JSON, no markdown wrapping.`;

  const text = await callAI(system, `Topic: ${topic || "General essay"}\n\nEssay:\n${essay}`);
  return safeParseJSON(text);
}

/**
 * Check if AI is configured
 */
export function isAIConfigured() {
  if (config.aiProvider === "openai") {
    return !!(config.openaiApiKey && config.openaiApiKey !== "your-openai-api-key");
  }
  if (config.aiProvider === "deepseek") {
    return !!(config.deepseekApiKey && config.deepseekApiKey !== "your-deepseek-api-key");
  }
  return !!(config.anthropicApiKey && config.anthropicApiKey !== "your-anthropic-api-key");
}

// ── Speaking AI ──

export async function roleplayReply(scenarioPrompt, userMessage, history = []) {
  const messages = [{ role: "system", content: scenarioPrompt }];
  for (const h of history.slice(-10)) {
    messages.push({ role: "user", content: h.user });
    messages.push({ role: "assistant", content: h.assistant });
  }
  messages.push({ role: "user", content: userMessage });

  const system = scenarioPrompt;
  const userContent = history.length > 0
    ? `Conversation history:\n${history.map(h => `User: ${h.user}\nAssistant: ${h.assistant}`).join("\n")}\n\nUser says: ${userMessage}`
    : userMessage;

  const text = await callAI(system, userContent);
  const parsed = safeParseJSON(text);
  if (parsed.error) {
    return { reply: text, correction: null };
  }
  return {
    reply: parsed.reply || text,
    correction: parsed.correction || null,
  };
}

export async function scoreSpeech(transcript, scenarioPrompt) {
  const system = `You are an English speaking coach. Evaluate the user's spoken English transcript against the conversation scenario. Return ONLY valid JSON:
{
  "score": number (0-100 overall),
  "pronunciation": number (0-100),
  "fluency": number (0-100),
  "vocabulary": number (0-100),
  "completeness": number (0-100),
  "feedback": string (brief feedback in Chinese, 2-3 sentences)
}`;

  const text = await callAI(system, `Scenario: ${scenarioPrompt}\n\nUser transcript: ${transcript}`);
  return safeParseJSON(text);
}

/**
 * Deep dive analysis for a word. Returns structured data with senses, examples,
 * collocations, etymology, cultural notes and related words.
 * Best-effort: any field may be empty on AI failure.
 */
export async function wordDeepDive(word, baseDef, signal) {
  const system = `You are an expert English lexicographer and etymologist for Chinese English learners.
Analyze the given word deeply. Return ONLY valid JSON, no markdown:

{
  "senses": [{ "definition_cn": "释义", "definition_en": "definition", "register": "formal|informal|literary|neutral" }],
  "example_sentences": [{ "sentence": "English sentence", "translation": "中文翻译", "context": "academic|daily|business|literary" }],
  "collocations": [{ "pattern": "verb + word", "meaning": "中文含义", "example": "English example" }],
  "etymology": "词源说明（中文）",
  "cultural_notes": "典故/文化背景/常见误用（中文）",
  "related_words": [{ "word": "related", "relation": "synonym|antonym|near-synonym|word-family" }]
}

Requirements:
- senses: at least 2, covering different uses
- example_sentences: at least 4, varied context
- collocations: at least 3 common patterns
- etymology: concise (1-2 sentences in Chinese)
- cultural_notes: if none applicable, empty string
- related_words: at least 3`;

  try {
    const prompt = `Word: ${word}${baseDef ? `\nBasic definition: ${baseDef}` : ""}`;
    const text = await callAI(system, prompt, signal);
    const parsed = safeParseJSON(text);
    if (parsed.error) return { _error: parsed.error };
    return {
      senses: Array.isArray(parsed.senses) ? parsed.senses : [],
      example_sentences: Array.isArray(parsed.example_sentences) ? parsed.example_sentences : [],
      collocations: Array.isArray(parsed.collocations) ? parsed.collocations : [],
      etymology: typeof parsed.etymology === "string" ? parsed.etymology : "",
      cultural_notes: typeof parsed.cultural_notes === "string" ? parsed.cultural_notes : "",
      related_words: Array.isArray(parsed.related_words) ? parsed.related_words : [],
    };
  } catch {
    return { _error: "AI deep dive unavailable" };
  }
}

/**
 * Analyze a selected text segment. Returns translation, synonyms, grammar notes, etc.
 * Best-effort: any field may be empty on AI failure.
 */
export async function analyzeSegment(text, context, signal) {
  const system = `You are an English tutor for Chinese learners. Analyze the given text segment.
Return ONLY valid JSON, no markdown:

{
  "translation": "中文翻译",
  "synonyms": [{ "phrase": "synonym phrase", "meaning": "中文解释" }],
  "similar_expressions": [{ "phrase": "similar pattern", "example": "English example" }],
  "grammar_notes": "语法说明（中文）",
  "cultural_references": "文化背景/典故（中文，如无则空字符串）"
}`;

  const prompt = `Text: "${text}"${context ? `\nSurrounding context: "${context}"` : ""}`;

  try {
    const raw = await callAI(system, prompt, signal);
    const parsed = safeParseJSON(raw);
    if (parsed.error) return { _error: parsed.error };
    return {
      translation: typeof parsed.translation === "string" ? parsed.translation : "",
      synonyms: Array.isArray(parsed.synonyms) ? parsed.synonyms : [],
      similar_expressions: Array.isArray(parsed.similar_expressions) ? parsed.similar_expressions : [],
      grammar_notes: typeof parsed.grammar_notes === "string" ? parsed.grammar_notes : "",
      cultural_references: typeof parsed.cultural_references === "string" ? parsed.cultural_references : "",
    };
  } catch {
    return { _error: "AI analysis unavailable" };
  }
}
