import "dotenv/config";
import fs from "fs";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { config, validateConfig } from "./config.js";
import { authMiddleware } from "./middleware/auth.js";
import { requestIdMiddleware, errorHandler } from "./middleware/error-handler.js";

import { initializeDatabase } from "./db/index.js";

// Import routes
import authRoutes from "./routes/auth.js";
import wordRoutes from "./routes/words.js";
import articleRoutes from "./routes/articles.js";
import mistakeRoutes from "./routes/mistakes.js";
import statRoutes from "./routes/stats.js";
import aiRoutes from "./routes/ai.js";
import clientErrorRoutes from "./routes/client-error.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestIdMiddleware);

// Project root for serving frontend files
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..", "..");

// Serve all static files (CSS, JSX, JS) from project root
app.use(express.static(root, { index: false }));

// GET / → the real app
app.get("/", (_req, res) => {
  res.sendFile(path.join(root, "app.html"));
});

// GET /design → original design canvas preview
app.get("/design", (_req, res) => {
  res.sendFile(path.join(root, "index.html"));
});

// Public routes
app.use("/api/auth", authRoutes);

// Protected routes
app.use("/api/words", authMiddleware, wordRoutes);
app.use("/api/articles", authMiddleware, articleRoutes);
app.use("/api/mistakes", authMiddleware, mistakeRoutes);
app.use("/api/stats", authMiddleware, statRoutes);
app.use("/api/ai", authMiddleware, aiRoutes);

// Client error reporting (public)
app.use("/api/log/client-error", clientErrorRoutes);

// Health + debug
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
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
    console.log(`Lumen server running on http://localhost:${config.port}`);
  });
});
