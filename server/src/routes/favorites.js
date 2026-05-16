import { Router } from "express";
import { db, schema } from "../db/index.js";
import { validate } from "../middleware/validation.js";
import { logger } from "../lib/logger.js";
import { eq, and, inArray } from "drizzle-orm";

const router = Router();

// GET /api/favorites — list all favorites with joined detail data
router.get("/", (req, res) => {
  try {
    const rows = db
      .select()
      .from(schema.favorites)
      .where(eq(schema.favorites.userId, req.userId))
      .all();

    // Collect item IDs by type
    const wordIds = [];
    const articleIds = [];
    const mistakeIds = [];
    for (const fav of rows) {
      if (fav.itemType === "word") wordIds.push(fav.itemId);
      else if (fav.itemType === "article") articleIds.push(fav.itemId);
      else if (fav.itemType === "mistake") mistakeIds.push(fav.itemId);
    }

    // Fetch word details
    const wordsMap = {};
    if (wordIds.length > 0) {
      const wordRows = db
        .select({
          id: schema.words.id,
          word: schema.words.word,
          pos: schema.words.pos,
          definition: schema.words.definition,
          phonetic: schema.words.phonetic,
          level: schema.words.level,
        })
        .from(schema.words)
        .where(inArray(schema.words.id, wordIds))
        .all();
      for (const w of wordRows) {
        wordsMap[w.id] = w;
      }
    }

    // Fetch article details
    const articlesMap = {};
    if (articleIds.length > 0) {
      const articleRows = db
        .select({
          id: schema.articles.id,
          title: schema.articles.title,
          source: schema.articles.source,
          level: schema.articles.level,
          wordCount: schema.articles.wordCount,
        })
        .from(schema.articles)
        .where(inArray(schema.articles.id, articleIds))
        .all();
      for (const a of articleRows) {
        articlesMap[a.id] = a;
      }
    }

    // Fetch mistake details
    const mistakesMap = {};
    if (mistakeIds.length > 0) {
      const mistakeRows = db
        .select({
          id: schema.mistakes.id,
          category: schema.mistakes.category,
          fromText: schema.mistakes.fromText,
          toText: schema.mistakes.toText,
          source: schema.mistakes.source,
          reviewCount: schema.mistakes.reviewCount,
          createdAt: schema.mistakes.createdAt,
        })
        .from(schema.mistakes)
        .where(inArray(schema.mistakes.id, mistakeIds))
        .all();
      for (const m of mistakeRows) {
        mistakesMap[m.id] = m;
      }
    }

    // Merge detail data into favorites
    const items = rows.map((fav) => {
      let detail = null;
      if (fav.itemType === "word") detail = wordsMap[fav.itemId] || null;
      else if (fav.itemType === "article") detail = articlesMap[fav.itemId] || null;
      else if (fav.itemType === "mistake") detail = mistakesMap[fav.itemId] || null;
      return { ...fav, detail };
    });

    // Group by itemType
    const grouped = {};
    for (const item of items) {
      if (!grouped[item.itemType]) grouped[item.itemType] = [];
      grouped[item.itemType].push(item);
    }

    res.json({ items, grouped, total: items.length });
  } catch (err) {
    logger.error({ err }, "get favorites error");
    res.status(500).json({ error: "获取收藏列表失败" });
  }
});

// POST /api/favorites/toggle — toggle favorite (insert if not exists, delete if exists)
router.post("/toggle", (req, res) => {
  try {
    const { itemType, itemId } = req.body;

    if (!itemType || !itemId) {
      return res.status(400).json({ error: "缺少必要参数" });
    }

    if (!["word", "article", "mistake"].includes(itemType)) {
      return res.status(400).json({ error: "无效的收藏类型" });
    }

    const existing = db
      .select()
      .from(schema.favorites)
      .where(
        and(
          eq(schema.favorites.userId, req.userId),
          eq(schema.favorites.itemType, itemType),
          eq(schema.favorites.itemId, parseInt(itemId))
        )
      )
      .get();

    if (existing) {
      // Remove favorite
      db.delete(schema.favorites)
        .where(eq(schema.favorites.id, existing.id))
        .run();
      res.json({ favorited: false, id: existing.id });
    } else {
      // Add favorite
      const result = db
        .insert(schema.favorites)
        .values({
          userId: req.userId,
          itemType,
          itemId: parseInt(itemId),
        })
        .run();
      res.json({ favorited: true, id: result.lastInsertRowid });
    }
  } catch (err) {
    logger.error({ err }, "toggle favorite error");
    res.status(500).json({ error: "操作收藏失败" });
  }
});

// DELETE /api/favorites/:id — remove a specific favorite
router.delete("/:id", (req, res) => {
  try {
    const row = db
      .select()
      .from(schema.favorites)
      .where(
        and(
          eq(schema.favorites.id, parseInt(req.params.id)),
          eq(schema.favorites.userId, req.userId)
        )
      )
      .get();

    if (!row) return res.status(404).json({ error: "收藏不存在" });

    db.delete(schema.favorites)
      .where(eq(schema.favorites.id, parseInt(req.params.id)))
      .run();

    res.json({ success: true });
  } catch (err) {
    logger.error({ err }, "delete favorite error");
    res.status(500).json({ error: "删除收藏失败" });
  }
});

export default router;
