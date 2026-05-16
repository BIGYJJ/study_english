import crypto from "crypto";
import { logger } from "../lib/logger.js";

function generateRequestId() {
  return "req_" + crypto.randomBytes(8).toString("hex");
}

export function requestIdMiddleware(req, _res, next) {
  req.requestId = generateRequestId();
  next();
}

export function errorHandler(err, req, res, _next) {
  const requestId = req.requestId || generateRequestId();
  const message = err?.message || "服务器内部错误";

  logger.error({ err, requestId, method: req.method, url: req.originalUrl }, message);

  res.status(500).json({
    error: message,
    requestId,
  });
}
