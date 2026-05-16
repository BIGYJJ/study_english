import rateLimit from "express-rate-limit";

// General API rate limit: 100 requests per minute per IP
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "请求过于频繁，请稍后再试" },
  validate: { xForwardedForHeader: false },
});

// Auth endpoints: 10 requests per minute per IP (brute force protection)
export const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "登录尝试过于频繁，请稍后再试" },
  validate: { xForwardedForHeader: false },
});

// AI endpoints: 20 requests per minute per IP (cost protection)
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "AI 请求已达上限，请稍后再试" },
  validate: { xForwardedForHeader: false },
});
