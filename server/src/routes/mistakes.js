// @ts-nocheck — Drizzle ORM generic inference not compatible with checkJs
import { Router } from "express";
import { db, schema } from "../db/index.js";
import { validate } from "../middleware/validation.js";
import { addMistakeSchema } from "../lib/validation.js";
import { eq, and, desc, sql } from "drizzle-orm";

const router = Router();

// GET /api/mistakes — mistake list grouped by category
router.get("/", (req, res) => {
  try {
    const { category, page = "1", limit = "50" } = req.query;

    let query = db
      .select()
      .from(schema.mistakes)
      .where(eq(schema.mistakes.userId, req.userId));

    if (category && category !== "全部") {
      query = query.where(eq(schema.mistakes.category, category));
    }

    const total = query.all().length;
    const rows = query
      .orderBy(desc(schema.mistakes.createdAt))
      .limit(parseInt(limit))
      .offset((parseInt(page) - 1) * parseInt(limit))
      .all();

    // Group by category
    const grouped = {};
    for (const m of rows) {
      if (!grouped[m.category]) grouped[m.category] = [];
      grouped[m.category].push(m);
    }

    // Stats
    const allMistakes = db
      .select()
      .from(schema.mistakes)
      .where(eq(schema.mistakes.userId, req.userId))
      .all();

    const reviewed = allMistakes.filter((m) => m.reviewCount >= 2).length;

    // Category counts
    const catCounts = {};
    for (const m of allMistakes) {
      catCounts[m.category] = (catCounts[m.category] || 0) + 1;
    }
    const topCategory =
      Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0] || [];

    res.json({
      groups: grouped,
      total: allMistakes.length,
      reviewed,
      stats: {
        total: allMistakes.length,
        reviewed,
        topCategory: topCategory[0] || "",
        topCategoryCount: topCategory[1] || 0,
        byCategory: catCounts,
      },
    });
  } catch (err) {
    console.error("get mistakes error:", err);
    res.status(500).json({ error: "获取错题失败" });
  }
});

// POST /api/mistakes — add a mistake
router.post("/", validate(addMistakeSchema), (req, res) => {
  try {
    const { category, fromText, toText, source } = req.body;

    const result = db
      .insert(schema.mistakes)
      .values({
        userId: req.userId,
        category,
        fromText,
        toText,
        source,
      })
      .run();

    res.json({ id: result.lastInsertRowid });
  } catch (err) {
    console.error("add mistake error:", err);
    res.status(500).json({ error: "添加错题失败" });
  }
});

// DELETE /api/mistakes/:id — remove a mistake
router.delete("/:id", (req, res) => {
  try {
    const row = db
      .select()
      .from(schema.mistakes)
      .where(
        and(
          eq(schema.mistakes.id, parseInt(req.params.id)),
          eq(schema.mistakes.userId, req.userId)
        )
      )
      .get();

    if (!row) return res.status(404).json({ error: "错题不存在" });

    db.delete(schema.mistakes)
      .where(eq(schema.mistakes.id, parseInt(req.params.id)))
      .run();

    res.json({ success: true });
  } catch (err) {
    console.error("delete mistake error:", err);
    res.status(500).json({ error: "删除错题失败" });
  }
});

export default router;
