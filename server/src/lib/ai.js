import { config } from "../config.js";

// Simple Claude/OpenAI compatible wrapper
// Uses OpenAI SDK for both (OpenAI-compatible Anthropic endpoint, or direct OpenAI)

async function callClaude(systemPrompt, userMessage) {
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
  });

  if (!resp.ok) {
    const err = await resp.text();
    throw new Error(`Claude API error ${resp.status}: ${err}`);
  }

  const data = await resp.json();
  return data.content[0].text;
}

async function callOpenAI(systemPrompt, userMessage) {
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

async function callDeepSeek(systemPrompt, userMessage) {
  // DeepSeek Anthropic-compatible endpoint (same format as Claude Messages API)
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
  });

  if (!resp.ok) {
    const err = await resp.text();
    throw new Error(`DeepSeek API error ${resp.status}: ${err}`);
  }

  const data = await resp.json();
  return data.content[0].text;
}

async function callAI(systemPrompt, userMessage) {
  if (config.aiProvider === "openai") {
    return callOpenAI(systemPrompt, userMessage);
  }
  if (config.aiProvider === "deepseek") {
    return callDeepSeek(systemPrompt, userMessage);
  }
  return callClaude(systemPrompt, userMessage);
}

/**
 * Generate word explanation + mnemonic
 */
export async function explainWord(word) {
  const system = `You are an English tutor for Chinese speakers. For a given English word, return a JSON object with:
- "definition_cn": Chinese definition (concise)
- "definition_en": English definition (concise)
- "pos": part of speech (e.g., "n.", "v.", "adj.")
- "mnemonic": a memory aid in Chinese (use sound-alikes, imagery, or character breakdown)
- "synonyms": array of 2-3 synonyms
- "antonyms": array of 1-2 antonyms (or empty array)

Return ONLY valid JSON, no markdown wrapping.`;

  const text = await callAI(system, `Word: ${word}`);
  return safeParseJSON(text);
}
export async function generateExamples(word, count = 2) {
  const system = `You are an English tutor. Generate example sentences for a given word.
Return a JSON array of objects, each with "sentence" (English) and "translation" (Chinese).
Sentences should be natural, varied in context, and at B1-B2 difficulty.
Return ONLY valid JSON array, no markdown wrapping.`;

  const text = await callAI(system, `Word: ${word}\nGenerate ${count} example sentences.`);
  return safeParseJSON(text);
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

/**
 * Roleplay conversation: AI replies to user in a scenario
 */
export async function roleplayReply(scenarioPrompt, userMessage, history) {
  const historyText = history && history.length > 0
    ? history.map((h) => `${h.role === "user" ? "User" : "AI"}: ${h.text}`).join("\n")
    : "";

  const system = `You are an English conversation partner for a Chinese learner.

Scenario context:
${scenarioPrompt}

Rules:
1. Stay in character and keep the conversation going naturally.
2. Reply in natural English appropriate to the scenario.
3. If the user makes a significant English mistake, provide a gentle correction.
4. Keep replies concise (1-3 sentences).

${historyText ? `Previous conversation:\n${historyText}\n` : ""}

Return a JSON object with:
- "reply": your response as the conversation partner
- "correction": optional correction of the user's English (if a mistake was made). Include the corrected form.

Return ONLY valid JSON, no markdown wrapping.`;

  const text = await callAI(system, `User says: ${userMessage}`);
  return safeParseJSON(text);
}

/**
 * Score a speaking session transcript
 */
export async function scoreSpeech(transcript, scenarioPrompt) {
  const system = `You are an English speaking evaluator for Chinese learners. Evaluate the following speaking session transcript.

Scenario: ${scenarioPrompt}

Return a JSON object with:
- "score": overall score (0-100)
- "pronunciation": pronunciation quality (0-100)
- "fluency": fluency assessment (0-100)
- "vocabulary": vocabulary usage (0-100)
- "completeness": how well the user completed the scenario tasks (0-100)
- "feedback": a brief encouraging feedback summary in Chinese (2-3 sentences)

Return ONLY valid JSON, no markdown wrapping.`;

  const text = await callAI(system, `Speaking session transcript:\n${transcript}`);
  return safeParseJSON(text);
}
