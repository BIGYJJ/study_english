import crypto from "crypto";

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

  console.error(`[${requestId}] ${req.method} ${req.originalUrl}:`, err?.stack || err);

  res.status(500).json({
    error: message,
    requestId,
  });
}
