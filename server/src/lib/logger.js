import pino from "pino";

const redactPaths = [
  "password",
  "passwordHash",
  "password_hash",
  "token",
  "apiKey",
  "api_key",
  "authorization",
  "x-api-key",
];

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  redact: {
    paths: redactPaths,
    censor: "[REDACTED]",
  },
});

export function createChildLogger(req) {
  return logger.child({
    requestId: req.requestId || "unknown",
    method: req.method,
    url: req.originalUrl || req.url,
    userId: req.userId || null,
  });
}
