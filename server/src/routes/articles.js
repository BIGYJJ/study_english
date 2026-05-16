// @ts-nocheck — Drizzle ORM generic inference not compatible with checkJs
import { Router } from "express";
import { db, schema } from "../db/index.js";
import { validate } from "../middleware/validation.js";
import { createArticleSchema } from "../lib/validation.js";
import { eq, desc } from "drizzle-orm";

const router = Router();

// GET /api/articles — article list
router.get("/", (req, res) => {
  try {
    const { level, page = "1", limit = "20" } = req.query;

    let query = db.select().from(schema.articles);
    if (level) query = query.where(eq(schema.articles.level, level));

    const total = query.all().length;
    const rows = query
      .orderBy(desc(schema.articles.createdAt))
      .limit(parseInt(limit))
      .offset((parseInt(page) - 1) * parseInt(limit))
      .all();

    res.json({ articles: rows, total, page: parseInt(page), limit: parseInt(limit) });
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

export default router;
