// @ts-nocheck — Drizzle ORM generic inference not compatible with checkJs
import { Router } from "express";
import { db, schema } from "../db/index.js";
import { eq, and, sql, count, gte } from "drizzle-orm";

const router = Router();

// GET /api/stats — overall stats for dashboard
router.get("/", (req, res) => {
  try {
    // Total words
    const totalWords = db
      .select({ count: count() })
      .from(schema.userWords)
      .where(eq(schema.userWords.userId, req.userId))
      .get().count;

    // Words mastered (stage >= 6)
    const mastered = db
      .select({ count: count() })
      .from(schema.userWords)
      .where(
        and(
          eq(schema.userWords.userId, req.userId),
          gte(schema.userWords.stage, 6)
        )
      )
      .get().count;

    // Due today
    const dueToday = db
      .select({ count: count() })
      .from(schema.userWords)
      .where(
        and(
          eq(schema.userWords.userId, req.userId),
          sql`${schema.userWords.nextReviewAt} <= datetime('now')`
        )
      )
      .get().count;

    // Study streak — simplified: count distinct days in last 90 days
    const recentSessions = db
      .select({ date: schema.studySessions.createdAt })
      .from(schema.studySessions)
      .where(
        and(
          eq(schema.studySessions.userId, req.userId),
          sql`${schema.studySessions.createdAt} >= datetime('now', '-90 days')`
        )
      )
      .orderBy(sql`${schema.studySessions.createdAt} DESC`)
      .all();

    // Calculate streak from sessions
    const studyDays = new Set(
      recentSessions.map((s) => s.date.slice(0, 10))
    );
    let streak = 0;
    const today = new Date().toISOString().slice(0, 10);
    let check = new Date();
    while (true) {
      const d = check.toISOString().slice(0, 10);
      if (studyDays.has(d) || (streak === 0 && d === today)) {
        // Today counts even without session yet (for display)
        if (studyDays.has(d)) streak++;
        else if (d === today) break; // stop counting at today
        check.setDate(check.getDate() - 1);
      } else {
        break;
      }
    }

    // Total study minutes (last 30 days)
    const last30Minutes = db
      .select({ total: sql`COALESCE(SUM(${schema.studySessions.durationMinutes}), 0)` })
      .from(schema.studySessions)
      .where(
        and(
          eq(schema.studySessions.userId, req.userId),
          sql`${schema.studySessions.createdAt} >= datetime('now', '-30 days')`
        )
      )
      .get().total;

    // Module breakdown (last 30 days)
    const moduleBreakdown = db
      .select({
        module: schema.studySessions.module,
        totalMinutes: sql`SUM(${schema.studySessions.durationMinutes})`,
      })
      .from(schema.studySessions)
      .where(
        and(
          eq(schema.studySessions.userId, req.userId),
          sql`${schema.studySessions.createdAt} >= datetime('now', '-30 days')`
        )
      )
      .groupBy(schema.studySessions.module)
      .all();

    res.json({
      totalWords,
      mastered,
      dueToday,
      streak,
      last30Minutes,
      moduleBreakdown,
    });
  } catch (err) {
    console.error("get stats error:", err);
    res.status(500).json({ error: "获取统计失败" });
  }
});

// GET /api/stats/radar — ability radar data
router.get("/radar", (req, res) => {
  try {
    // Simplified: calculate scores from review accuracy and module activity
    // In production, this would use more sophisticated metrics

    const reviewAccuracy = db
      .select({
        total: count(),
        passed: sql`SUM(CASE WHEN ${schema.userWords.stage} >= 3 THEN 1 ELSE 0 END)`,
      })
      .from(schema.userWords)
      .where(eq(schema.userWords.userId, req.userId))
      .get();

    const accuracy = reviewAccuracy.total
      ? Math.round((reviewAccuracy.passed / reviewAccuracy.total) * 100)
      : 0;

    const moduleMinutes = {};
    const breakdown = db
      .select({
        module: schema.studySessions.module,
        total: sql`SUM(${schema.studySessions.durationMinutes})`,
      })
      .from(schema.studySessions)
      .where(eq(schema.studySessions.userId, req.userId))
      .groupBy(schema.studySessions.module)
      .all();

    for (const m of breakdown) {
      moduleMinutes[m.module] = m.total;
    }

    // Map to 6 dimensions (0-100 scale)
    const radar = {
      listening: Math.min(100, Math.round((moduleMinutes.listening || 0) / 5 + accuracy * 0.3)),
      speaking: Math.min(100, Math.round((moduleMinutes.speaking || 0) / 5 + accuracy * 0.2)),
      reading: Math.min(100, Math.round((moduleMinutes.reading || 0) / 5 + accuracy * 0.4)),
      writing: Math.min(100, Math.round((moduleMinutes.writing || 0) / 5 + accuracy * 0.3)),
      vocabulary: accuracy,
      grammar: Math.min(100, Math.round(accuracy * 0.85)),
    };

    res.json({ radar });
  } catch (err) {
    console.error("get radar error:", err);
    res.status(500).json({ error: "获取能力雷达失败" });
  }
});

// GET /api/stats/heatmap — activity heatmap (last 12 weeks)
router.get("/heatmap", (req, res) => {
  try {
    const sessions = db
      .select({ date: schema.studySessions.createdAt })
      .from(schema.studySessions)
      .where(
        and(
          eq(schema.studySessions.userId, req.userId),
          sql`${schema.studySessions.createdAt} >= datetime('now', '-84 days')`
        )
      )
      .all();

    // Build a map of date -> count
    const dateMap = {};
    for (const s of sessions) {
      const d = s.date.slice(0, 10);
      dateMap[d] = (dateMap[d] || 0) + 1;
    }

    // Build 12 weeks × 7 days grid
    const weeks = [];
    const now = new Date();
    for (let w = 11; w >= 0; w--) {
      const week = [];
      for (let d = 6; d >= 0; d--) {
        const date = new Date(now);
        date.setDate(date.getDate() - (w * 7 + d));
        const key = date.toISOString().slice(0, 10);
        week.push({ date: key, count: dateMap[key] || 0 });
      }
      weeks.push(week);
    }

    res.json({ weeks });
  } catch (err) {
    console.error("get heatmap error:", err);
    res.status(500).json({ error: "获取热力图失败" });
  }
});

export default router;
