import "dotenv/config";
import fs from "fs";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { config, validateConfig } from "./config.js";
import { authMiddleware } from "./middleware/auth.js";
import { requestIdMiddleware, errorHandler } from "./middleware/error-handler.js";
import { apiLimiter, authLimiter, aiLimiter } from "./middleware/rate-limit.js";
import { originCheck } from "./middleware/csrf.js";
import { logger } from "./lib/logger.js";

import { initializeDatabase, sqlite } from "./db/index.js";

// Import routes
import authRoutes from "./routes/auth.js";
import wordRoutes from "./routes/words.js";
import articleRoutes from "./routes/articles.js";
import mistakeRoutes from "./routes/mistakes.js";
import statRoutes from "./routes/stats.js";
import aiRoutes from "./routes/ai.js";
import speakingRoutes from "./routes/speaking.js";
import listeningRoutes from "./routes/listening.js";
import settingsRoutes from "./routes/settings.js";
import favoritesRoutes from "./routes/favorites.js";
import clientErrorRoutes from "./routes/client-error.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestIdMiddleware);
app.use("/api", originCheck);
app.use("/api", apiLimiter);

// Project root for serving frontend files
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..", "..");

// Serve all static files (CSS, JSX, JS) from project root
// 1-hour cache for performance; immutable assets (icons, fonts) get 1 year
const staticOpts = {
  index: false,
  maxAge: "1h",
  setHeaders: (res, filePath) => {
    if (/\.(png|svg|woff2?)$/.test(filePath)) {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    }
  },
};
app.use(express.static(root, staticOpts));

// GET / → the real app. Use the precompiled local bundle by default so the app
// works offline; set LUMEN_DEV_HTML=1 when editing JSX with in-browser Babel.
const appEntry = process.env.LUMEN_DEV_HTML === "1" ? "app.html" : "app-prod.html";
app.get("/", (_req, res) => {
  res.sendFile(path.join(root, appEntry));
});

// GET /design → original design canvas preview
app.get("/design", (_req, res) => {
  res.sendFile(path.join(root, "index.html"));
});

// Public routes
app.use("/api/auth", authLimiter, authRoutes);

// Protected routes
app.use("/api/words", authMiddleware, wordRoutes);
app.use("/api/articles", authMiddleware, articleRoutes);
app.use("/api/mistakes", authMiddleware, mistakeRoutes);
app.use("/api/stats", authMiddleware, statRoutes);
app.use("/api/ai", authMiddleware, aiLimiter, aiRoutes);
app.use("/api/speaking", authMiddleware, speakingRoutes);
app.use("/api/listening", authMiddleware, listeningRoutes);
app.use("/api/settings", authMiddleware, settingsRoutes);
app.use("/api/favorites", authMiddleware, favoritesRoutes);

// Client error reporting (public)
app.use("/api/log/client-error", clientErrorRoutes);

// Health + debug
const startTime = new Date();

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    uptime: Math.floor((Date.now() - startTime.getTime()) / 1000),
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/ready", (_req, res) => {
  let dbOk = true;
  try {
    sqlite.prepare("SELECT 1").get();
  } catch {
    dbOk = false;
  }
  res.json({
    ready: dbOk,
    db: dbOk ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/debug", (_req, res) => {
  res.json({
    root,
    hasIndex: fs.existsSync(path.join(root, "index.html")),
    files: fs.readdirSync(root).slice(0, 20),
  });
});

// Global error handler (must be last middleware)
app.use(errorHandler);

// Validate required config before starting
validateConfig();

// Initialize database (create tables + seed demo data if empty), then start
initializeDatabase().then(() => {
  app.listen(config.port, () => {
    logger.info({ port: config.port }, "Lumen server started");
  });
});
