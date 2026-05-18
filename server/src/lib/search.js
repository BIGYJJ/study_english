import { config } from "../config.js";

/**
 * Search for articles. Uses Tavily API if configured, otherwise falls back to AI generation.
 * Returns Array<{ title, url, summary, estimatedLevel, source }>
 */
export async function discoverArticles(topic, level, signal) {
  // Try Tavily first
  if (config.tavilyApiKey) {
    try {
      return await searchTavily(topic, level, signal);
    } catch (e) {
      // Fall through to AI generation
    }
  }
  // AI-generated fallback
  return generateArticles(topic, level, signal);
}

async function searchTavily(topic, level, signal) {
  const resp = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: config.tavilyApiKey,
      query: `${topic} English reading`,
      search_depth: "basic",
      max_results: 5,
      include_answer: false,
    }),
    signal,
  });

  if (!resp.ok) throw new Error(`Tavily error ${resp.status}`);

  const data = await resp.json();
  if (!data.results || !Array.isArray(data.results)) return [];

  return data.results.slice(0, 5).map((r) => ({
    title: r.title || "Untitled",
    url: r.url || "",
    summary: r.content?.slice(0, 300) || "",
    estimatedLevel: level,
    source: new URL(r.url).hostname,
  }));
}

async function generateArticles(topic, level, signal) {
  // Generate article recommendations via AI
  const { callAI, safeParseJSON } = await import("./ai.js");

  const system = `You are an English teacher helping a Chinese learner at ${level} level.
Generate 3 article recommendations on "${topic}". Return ONLY valid JSON array:

[
  { "title": "article title", "summary": "2-3 sentence summary in English", "source": "AI-generated" }
]

Articles should be appropriate for ${level} level, engaging, and educational.`;

  const text = await callAI(system, `Topic: ${topic}`, signal);
  const parsed = safeParseJSON(text);

  if (!Array.isArray(parsed)) {
    return [{
      title: `${topic} — English Reading`,
      summary: `A curated reading about ${topic} for ${level} level learners. Import this article to read and learn.`,
      estimatedLevel: level,
      source: "AI-generated",
      url: "",
    }];
  }

  return parsed.map((r) => ({
    title: r.title || topic,
    url: "",
    summary: r.summary || "",
    estimatedLevel: level,
    source: "AI-generated",
  }));
}
