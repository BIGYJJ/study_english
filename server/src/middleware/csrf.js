import { config } from "../config.js";

const allowedOrigins = config.corsOrigin
  ? [config.corsOrigin]
  : ["http://localhost:3001", "http://localhost:5000", "http://127.0.0.1:3001"];

export function originCheck(req, res, next) {
  // Only check mutating methods
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();

  const origin = req.get("origin");
  // If no origin header, allow (same-origin requests from browsers omit origin)
  if (!origin) return next();

  if (!allowedOrigins.some((allowed) => origin === allowed || allowed === "*")) {
    return res.status(403).json({ error: "不允许的请求来源" });
  }

  next();
}
