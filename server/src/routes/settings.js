// @ts-nocheck — Drizzle ORM generic inference not compatible with checkJs
import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, schema } from "../db/index.js";
import { validate } from "../middleware/validation.js";
import { generateAnkiCSV } from "../lib/anki-export.js";
import { generateAnkiAPKG } from "../lib/anki-apkg.js";
import { eq, and, isNull, inArray } from "drizzle-orm";
import { z } from "zod";

const router = Router();

// ── Validation schemas ──
const cefrLevels = ["A1", "A2", "B1", "B2", "C1", "C2"];

const updateProfileSchema = z.object({
  name: z.string().min(1, "昵称不能为空").max(100).optional(),
  targetLevel: z.enum(cefrLevels).optional(),
  dailyGoalMinutes: z.number().int().min(5).max(120).optional(),
  dailyNewWords: z.number().int().min(5).max(100).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "请输入当前密码"),
  newPassword: z
    .string()
    .min(8, "密码至少需要 8 位")
    .regex(/[a-zA-Z]/, "密码必须包含字母")
    .regex(/[0-9]/, "密码必须包含数字"),
});

const updatePreferencesSchema = z.object({
  theme: z.string().max(50).optional(),
  voice_speed: z.string().max(20).optional(),
  voice_accent: z.string().max(20).optional(),
  ai_provider: z.string().max(50).optional(),
});

// ── GET /api/settings/profile ──
router.get("/profile", async (req, res) => {
  try {
    const user = db
      .select({
        id: schema.users.id,
        name: schema.users.name,
        email: schema.users.email,
        targetLevel: schema.users.targetLevel,
        dailyGoalMinutes: schema.users.dailyGoalMinutes,
        dailyNewWords: schema.users.dailyNewWords,
        createdAt: schema.users.createdAt,
      })
      .from(schema.users)
      .where(
        and(
          eq(schema.users.id, req.userId),
          isNull(schema.users.deletedAt)
        )
      )
      .get();

    if (!user) {
      return res.status(404).json({ error: "用户不存在" });
    }

    // Get all settings for this user
    const settingsRows = db
      .select()
      .from(schema.settings)
      .where(eq(schema.settings.userId, req.userId))
      .all();

    const settingsObj = {};
    for (const s of settingsRows) {
      settingsObj[s.key] = s.value;
    }

    res.json({ profile: user, settings: settingsObj });
  } catch (err) {
    console.error("get settings profile error:", err);
    res.status(500).json({ error: "获取设置失败" });
  }
});

// ── PUT /api/settings/profile ──
router.put("/profile", validate(updateProfileSchema), async (req, res) => {
  try {
    const { name, targetLevel, dailyGoalMinutes, dailyNewWords } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (targetLevel !== undefined) updates.targetLevel = targetLevel;
    if (dailyGoalMinutes !== undefined) updates.dailyGoalMinutes = dailyGoalMinutes;
    if (dailyNewWords !== undefined) updates.dailyNewWords = dailyNewWords;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "没有需要更新的字段" });
    }

    db.update(schema.users)
      .set(updates)
      .where(eq(schema.users.id, req.userId))
      .run();

    // Return updated profile
    const user = db
      .select({
        id: schema.users.id,
        name: schema.users.name,
        email: schema.users.email,
        targetLevel: schema.users.targetLevel,
        dailyGoalMinutes: schema.users.dailyGoalMinutes,
        dailyNewWords: schema.users.dailyNewWords,
        createdAt: schema.users.createdAt,
      })
      .from(schema.users)
      .where(eq(schema.users.id, req.userId))
      .get();

    res.json({ profile: user });
  } catch (err) {
    console.error("update profile error:", err);
    res.status(500).json({ error: "更新设置失败" });
  }
});

// ── PUT /api/settings/password ──
router.put("/password", validate(changePasswordSchema), async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = db
      .select({ passwordHash: schema.users.passwordHash })
      .from(schema.users)
      .where(eq(schema.users.id, req.userId))
      .get();

    if (!user) {
      return res.status(404).json({ error: "用户不存在" });
    }

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "当前密码不正确" });
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    db.update(schema.users)
      .set({ passwordHash: newHash })
      .where(eq(schema.users.id, req.userId))
      .run();

    res.json({ success: true });
  } catch (err) {
    console.error("change password error:", err);
    res.status(500).json({ error: "修改密码失败" });
  }
});

// ── GET /api/settings/preferences ──
router.get("/preferences", async (req, res) => {
  try {
    const rows = db
      .select()
      .from(schema.settings)
      .where(eq(schema.settings.userId, req.userId))
      .all();

    const preferences = {};
    for (const s of rows) {
      preferences[s.key] = s.value;
    }

    res.json({ preferences });
  } catch (err) {
    console.error("get preferences error:", err);
    res.status(500).json({ error: "获取偏好设置失败" });
  }
});

// ── PUT /api/settings/preferences ──
router.put("/preferences", validate(updatePreferencesSchema), async (req, res) => {
  try {
    const updates = req.body;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "没有需要更新的字段" });
    }

    for (const [key, value] of Object.entries(updates)) {
      if (value === undefined) continue;

      // Check if key already exists
      const existing = db
        .select()
        .from(schema.settings)
        .where(
          and(
            eq(schema.settings.userId, req.userId),
            eq(schema.settings.key, key)
          )
        )
        .get();

      if (existing) {
        db.update(schema.settings)
          .set({ value })
          .where(
            and(
              eq(schema.settings.userId, req.userId),
              eq(schema.settings.key, key)
            )
          )
          .run();
      } else {
        db.insert(schema.settings)
          .values({ userId: req.userId, key, value })
          .run();
      }
    }

    // Return updated preferences
    const rows = db
      .select()
      .from(schema.settings)
      .where(eq(schema.settings.userId, req.userId))
      .all();

    const preferences = {};
    for (const s of rows) {
      preferences[s.key] = s.value;
    }

    res.json({ preferences });
  } catch (err) {
    console.error("update preferences error:", err);
    res.status(500).json({ error: "更新偏好设置失败" });
  }
});

// ── GET /api/settings/export — full data export ──
router.get("/export", async (req, res) => {
  try {
    // Profile (exclude password_hash)
    const profile = db
      .select({
        id: schema.users.id,
        name: schema.users.name,
        email: schema.users.email,
        targetLevel: schema.users.targetLevel,
        dailyGoalMinutes: schema.users.dailyGoalMinutes,
        dailyNewWords: schema.users.dailyNewWords,
        createdAt: schema.users.createdAt,
      })
      .from(schema.users)
      .where(eq(schema.users.id, req.userId))
      .get();

    // Words with SRS state and examples
    const userWordsData = db
      .select({
        userWordId: schema.userWords.id,
        wordId: schema.words.id,
        word: schema.words.word,
        pos: schema.words.pos,
        definition: schema.words.definition,
        phonetic: schema.words.phonetic,
        level: schema.words.level,
        stage: schema.userWords.stage,
        easeFactor: schema.userWords.easeFactor,
        intervalDays: schema.userWords.intervalDays,
        repetitions: schema.userWords.repetitions,
        nextReviewAt: schema.userWords.nextReviewAt,
        lastReviewAt: schema.userWords.lastReviewAt,
        createdAt: schema.userWords.createdAt,
      })
      .from(schema.userWords)
      .innerJoin(schema.words, eq(schema.userWords.wordId, schema.words.id))
      .where(eq(schema.userWords.userId, req.userId))
      .all();

    // Get examples for all user words
    const wordIds = userWordsData.map((w) => w.wordId);
    const examples = wordIds.length
      ? db
          .select()
          .from(schema.wordExamples)
          .where(inArray(schema.wordExamples.wordId, wordIds))
          .all()
      : [];

    const examplesByWordId = {};
    for (const ex of examples) {
      if (!examplesByWordId[ex.wordId]) examplesByWordId[ex.wordId] = [];
      examplesByWordId[ex.wordId].push(ex);
    }

    const wordsWithExamples = userWordsData.map((w) => ({
      ...w,
      examples: examplesByWordId[w.wordId] || [],
    }));

    // Mistakes
    const mistakesData = db
      .select()
      .from(schema.mistakes)
      .where(eq(schema.mistakes.userId, req.userId))
      .all();

    // Study sessions
    const sessionsData = db
      .select()
      .from(schema.studySessions)
      .where(eq(schema.studySessions.userId, req.userId))
      .all();

    // Settings
    const settingsRows = db
      .select()
      .from(schema.settings)
      .where(eq(schema.settings.userId, req.userId))
      .all();

    const settingsData = {};
    for (const s of settingsRows) {
      settingsData[s.key] = s.value;
    }

    res.json({
      exportedAt: new Date().toISOString(),
      profile,
      words: wordsWithExamples,
      mistakes: mistakesData,
      studySessions: sessionsData,
      settings: settingsData,
    });
  } catch (err) {
    console.error("export data error:", err);
    res.status(500).json({ error: "导出数据失败" });
  }
});

// ── POST /api/settings/delete-account — soft delete ──
router.post("/delete-account", async (req, res) => {
  try {
    db.update(schema.users)
      .set({ deletedAt: new Date().toISOString().replace("T", " ").slice(0, 19) })
      .where(eq(schema.users.id, req.userId))
      .run();

    res.json({
      message: "账户已标记为删除，数据将在30天后永久删除。如需恢复，请联系支持。",
    });
  } catch (err) {
    console.error("delete account error:", err);
    res.status(500).json({ error: "删除账户失败" });
  }
});

// ── POST /api/settings/export-anki — Anki CSV export ──
router.post("/export-anki", async (req, res) => {
  try {
    // Get user words with examples
    const userWordsData = db
      .select({
        userWordId: schema.userWords.id,
        wordId: schema.words.id,
        word: schema.words.word,
        pos: schema.words.pos,
        definition: schema.words.definition,
        phonetic: schema.words.phonetic,
        stage: schema.userWords.stage,
      })
      .from(schema.userWords)
      .innerJoin(schema.words, eq(schema.userWords.wordId, schema.words.id))
      .where(eq(schema.userWords.userId, req.userId))
      .all();

    // Get examples
    const wordIds = userWordsData.map((w) => w.wordId);
    const examples = wordIds.length
      ? db
          .select()
          .from(schema.wordExamples)
          .where(inArray(schema.wordExamples.wordId, wordIds))
          .all()
      : [];

    const examplesByWordId = {};
    for (const ex of examples) {
      if (!examplesByWordId[ex.wordId]) examplesByWordId[ex.wordId] = [];
      examplesByWordId[ex.wordId].push(ex);
    }

    const wordsWithExamples = userWordsData.map((w) => ({
      ...w,
      examples: examplesByWordId[w.wordId] || [],
    }));

    const csv = generateAnkiCSV(wordsWithExamples);

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=lumen-anki-export.csv"
    );
    res.send(csv);
  } catch (err) {
    console.error("export anki error:", err);
    res.status(500).json({ error: "导出 Anki 失败" });
  }
});

// ── POST /api/settings/export-anki-apkg — Anki .apkg binary export ──
router.post("/export-anki-apkg", async (req, res) => {
  try {
    // Get user words with examples (same as CSV export)
    const userWordsData = db
      .select({
        userWordId: schema.userWords.id,
        wordId: schema.words.id,
        word: schema.words.word,
        pos: schema.words.pos,
        definition: schema.words.definition,
        phonetic: schema.words.phonetic,
        stage: schema.userWords.stage,
      })
      .from(schema.userWords)
      .innerJoin(schema.words, eq(schema.userWords.wordId, schema.words.id))
      .where(eq(schema.userWords.userId, req.userId))
      .all();

    // Get examples
    const wordIds = userWordsData.map((w) => w.wordId);
    const examples = wordIds.length
      ? db
          .select()
          .from(schema.wordExamples)
          .where(inArray(schema.wordExamples.wordId, wordIds))
          .all()
      : [];

    const examplesByWordId = {};
    for (const ex of examples) {
      if (!examplesByWordId[ex.wordId]) examplesByWordId[ex.wordId] = [];
      examplesByWordId[ex.wordId].push(ex);
    }

    const wordsWithExamples = userWordsData.map((w) => ({
      ...w,
      examples: examplesByWordId[w.wordId] || [],
    }));

    const apkgBuffer = await generateAnkiAPKG(wordsWithExamples);

    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=lumen-anki-export.apkg"
    );
    res.setHeader("Content-Length", apkgBuffer.length);
    res.send(apkgBuffer);
  } catch (err) {
    console.error("export anki apkg error:", err);
    res.status(500).json({ error: "导出 Anki .apkg 失败" });
  }
});

export default router;
