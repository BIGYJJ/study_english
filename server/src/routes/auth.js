import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, schema } from "../db/index.js";
import { generateToken } from "../middleware/auth.js";
import { eq } from "drizzle-orm";

const router = Router();

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "请填写昵称、邮箱和密码" });
    }

    const existing = db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, email))
      .get();

    if (existing) {
      return res.status(409).json({ error: "该邮箱已注册" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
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

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "请输入邮箱和密码" });
    }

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
