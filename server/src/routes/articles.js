// @ts-nocheck — Drizzle ORM generic inference not compatible with checkJs
import { Router } from "express";
import { db, schema } from "../db/index.js";
import { validate } from "../middleware/validation.js";
import { createArticleSchema } from "../lib/validation.js";
import { and, desc, eq, like, or } from "drizzle-orm";
import { Readability } from "@mozilla/readability";
import { JSDOM } from "jsdom";
import { isAIConfigured, explainWord } from "../lib/ai.js";
import { z } from "zod";

const router = Router();

const importUrlSchema = z.object({ url: z.string().url().max(2000) });

// SSRF defense: reject private/local IP ranges
const SSRF_BLOCKED = [
  /^https?:\/\/127\./,
  /^https?:\/\/localhost/i,
  /^https?:\/\/10\./,
  /^https?:\/\/192\.168\./,
  /^https?:\/\/172\.(1[6-9]|2\d|3[01])\./,
  /^https?:\/\/0\.0\.0\.0/,
  /^https?:\/\/\[::1\]/,
  /^file:\/\//i,
];

function isSSRF(url) {
  return SSRF_BLOCKED.some((r) => r.test(url));
}

// GET /api/articles — article list
router.get("/", (req, res) => {
  try {
    const { level, search, page = "1", limit = "20" } = req.query;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));

    let query = db.select().from(schema.articles);
    const conditions = [];
    if (level) conditions.push(eq(schema.articles.level, level));
    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      conditions.push(or(
        like(schema.articles.title, q),
        like(schema.articles.source, q),
        like(schema.articles.content, q)
      ));
    }
    if (conditions.length) query = query.where(and(...conditions));

    const total = query.all().length;
    const rows = query
      .orderBy(desc(schema.articles.createdAt))
      .limit(limitNum)
      .offset((pageNum - 1) * limitNum)
      .all();

    res.json({ articles: rows, total, page: pageNum, limit: limitNum });
  } catch (err) {
    console.error("get articles error:", err);
    res.status(500).json({ error: "获取文章列表失败" });
  }
});

// GET /api/articles/:id — article detail with highlighted words
router.get("/:id", (req, res) => {
  try {
    const article = db
      .select()
      .from(schema.articles)
      .where(eq(schema.articles.id, parseInt(req.params.id)))
      .get();

    if (!article) return res.status(404).json({ error: "文章不存在" });

    const words = db
      .select({
        id: schema.words.id,
        word: schema.words.word,
        pos: schema.words.pos,
        definition: schema.words.definition,
        phonetic: schema.words.phonetic,
      })
      .from(schema.articleWords)
      .innerJoin(schema.words, eq(schema.articleWords.wordId, schema.words.id))
      .where(eq(schema.articleWords.articleId, article.id))
      .all();

    res.json({ article, words });
  } catch (err) {
    console.error("get article error:", err);
    res.status(500).json({ error: "获取文章详情失败" });
  }
});

// POST /api/articles — create article
router.post("/", validate(createArticleSchema), (req, res) => {
  try {
    const { title, source, content, level } = req.body;

    const wordCount = content.split(/\s+/).length;

    const result = db
      .insert(schema.articles)
      .values({ title, source, content, level, wordCount })
      .run();

    res.json({ id: result.lastInsertRowid });
  } catch (err) {
    console.error("create article error:", err);
    res.status(500).json({ error: "创建文章失败" });
  }
});

// POST /api/articles/import-url — import article from URL
router.post("/import-url", async (req, res) => {
  try {
    const parsed = importUrlSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "请提供有效的 HTTPS URL" });
    }

    const { url } = parsed.data;

    if (isSSRF(url)) {
      return res.status(403).json({ error: "不允许导入该地址" });
    }

    if (!url.startsWith("https://") && !url.startsWith("http://")) {
      return res.status(400).json({ error: "仅支持 HTTP/HTTPS URL" });
    }

    // Fetch with timeout
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    let resp;
    try {
      resp = await fetch(url, { signal: ctrl.signal, headers: { "User-Agent": "Lumen/1.0" } });
    } catch (e) {
      clearTimeout(timer);
      return res.status(502).json({ error: "无法访问该 URL: " + e.message });
    }
    clearTimeout(timer);

    if (!resp.ok) {
      return res.status(502).json({ error: `URL 返回 ${resp.status}` });
    }

    // Limit response size
    const text = await resp.text();
    if (text.length > 1024 * 1024) {
      return res.status(413).json({ error: "文章内容过大（>1MB）" });
    }

    // Extract with Readability
    const dom = new JSDOM(text, { url });
    const reader = new Readability(dom.window.document);
    const extracted = reader.parse();

    if (!extracted || !extracted.title || !extracted.textContent) {
      return res.status(422).json({ error: "无法从该页面提取文章内容，请尝试粘贴文本导入" });
    }

    // Clean content: remove excess whitespace
    const content = extracted.textContent.replace(/\n{3,}/g, "\n\n").trim();
    const wordCount = content.split(/\s+/).length;

    // Heuristic level estimate
    const avgWordLen = content.replace(/\s+/g, "").length / Math.max(wordCount, 1);
    const level = avgWordLen > 6 ? "C1" : avgWordLen > 5 ? "B2" : avgWordLen > 4.3 ? "B1" : "A2";

    const result = db.insert(schema.articles).values({
      title: extracted.title.slice(0, 200),
      source: new URL(url).hostname,
      content,
      level,
      wordCount,
    }).run();

    res.json({
      articleId: result.lastInsertRowid,
      title: extracted.title,
      level,
      wordCount,
      excerpt: content.slice(0, 300),
    });
  } catch (err) {
    console.error("import-url error:", err);
    res.status(500).json({ error: "导入失败: " + err.message });
  }
});

// POST /api/articles/discover — AI-powered article discovery
router.post("/discover", async (req, res) => {
  try {
    const { topic, level, maxResults } = req.body;
    if (!topic || typeof topic !== "string" || topic.length > 200) {
      return res.status(400).json({ error: "请输入搜索主题" });
    }

    const searchLevel = level || "B2";
    const { discoverArticles } = await import("../lib/search.js");

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30000);
    const results = await discoverArticles(topic.trim(), searchLevel, ctrl.signal);
    clearTimeout(timer);

    res.json({ results: results.slice(0, maxResults || 5), topic, level: searchLevel });
  } catch (err) {
    console.error("discover error:", err);
    res.status(500).json({ error: "搜索失败: " + err.message });
  }
});

export default router;
