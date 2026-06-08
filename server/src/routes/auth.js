import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, schema } from "../db/index.js";
import { generateToken } from "../middleware/auth.js";
import { validate } from "../middleware/validation.js";
import { registerSchema, loginSchema, localLoginSchema } from "../lib/validation.js";
import { and, eq } from "drizzle-orm";

const router = Router();
const LOCAL_EMAIL = "local@lumen.local";

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    targetLevel: user.targetLevel,
    dailyGoalMinutes: user.dailyGoalMinutes,
    dailyNewWords: user.dailyNewWords,
  };
}

function enrollStarterWords(userId) {
  const starterWords = db
    .select({ id: schema.words.id })
    .from(schema.words)
    .limit(80)
    .all();

  for (const item of starterWords) {
    const existing = db
      .select({ id: schema.userWords.id })
      .from(schema.userWords)
      .where(
        and(
          eq(schema.userWords.userId, userId),
          eq(schema.userWords.wordId, item.id)
        )
      )
      .get();

    if (!existing) {
      db.insert(schema.userWords)
        .values({ userId, wordId: item.id })
        .run();
    }
  }
}

// POST /api/auth/register
router.post("/register", validate(registerSchema), async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existing = db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, email))
      .get();

    if (existing) {
      return res.status(409).json({ error: "该邮箱已注册" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = db
      .insert(schema.users)
      .values({ name, email, passwordHash })
      .run();

    const userId = result.lastInsertRowid;
    const token = generateToken(userId);

    res.json({ token, user: { id: userId, name, email } });
  } catch (err) {
    console.error("register error:", err);
    res.status(500).json({ error: "注册失败" });
  }
});

// POST /api/auth/local
// Local-first profile: no online account, no email workflow, same SQLite user table.
router.post("/local", validate(localLoginSchema), async (req, res) => {
  try {
    const { name } = req.body;

    let user = db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, LOCAL_EMAIL))
      .get();

    if (!user) {
      const passwordHash = await bcrypt.hash(`local-${Date.now()}-${Math.random()}`, 12);
      const result = db
        .insert(schema.users)
        .values({
          name,
          email: LOCAL_EMAIL,
          passwordHash,
          targetLevel: "B2",
          dailyGoalMinutes: 30,
          dailyNewWords: 20,
        })
        .run();

      user = db
        .select()
        .from(schema.users)
        .where(eq(schema.users.id, Number(result.lastInsertRowid)))
        .get();
    } else if (name && name !== user.name) {
      db.update(schema.users)
        .set({ name, deletedAt: null })
        .where(eq(schema.users.id, user.id))
        .run();

      user = db
        .select()
        .from(schema.users)
        .where(eq(schema.users.id, user.id))
        .get();
    }

    enrollStarterWords(user.id);
    const token = generateToken(user.id);
    res.json({ token, user: publicUser(user), local: true });
  } catch (err) {
    console.error("local login error:", err);
    res.status(500).json({ error: "进入本地学习失败" });
  }
});

// POST /api/auth/login
router.post("/login", validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, email))
      .get();

    if (!user) {
      return res.status(401).json({ error: "邮箱或密码错误" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "邮箱或密码错误" });
    }

    const token = generateToken(user.id);
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("login error:", err);
    res.status(500).json({ error: "登录失败" });
  }
});

// GET /api/auth/me
router.get("/me", async (req, res) => {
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
      .where(eq(schema.users.id, req.userId))
      .get();

    if (!user) return res.status(404).json({ error: "用户不存在" });
    res.json({ user });
  } catch (err) {
    console.error("me error:", err);
    res.status(500).json({ error: "获取用户信息失败" });
  }
});

export default router;
