import { describe, it, expect, vi } from "vitest";

// vi.hoisted runs before any imports, ensuring env is set when config.js loads
vi.hoisted(() => {
  process.env.JWT_SECRET = "test-jwt-secret-for-middleware-coverage";
});

// Static import — but env is already set via vi.hoisted
import jwt from "jsonwebtoken";
import { authMiddleware, generateToken } from "../auth.js";

describe("authMiddleware", () => {
  it("returns 401 when no Authorization header", () => {
    const req = { headers: {} };
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const next = vi.fn();

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: "未登录" });
    expect(next).not.toHaveBeenCalled();
  });

  it("returns 401 when Authorization header does not start with Bearer", () => {
    const req = { headers: { authorization: "Basic abc123" } };
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const next = vi.fn();

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("returns 401 for invalid token", () => {
    const req = { headers: { authorization: "Bearer invalid-token" } };
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const next = vi.fn();

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("returns 401 for expired token", () => {
    const expiredToken = jwt.sign(
      { userId: 1 },
      "test-jwt-secret-for-middleware-coverage",
      { expiresIn: "0s" }
    );

    const req = { headers: { authorization: `Bearer ${expiredToken}` } };
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const next = vi.fn();

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("calls next() and sets req.userId for valid token", () => {
    const token = jwt.sign(
      { userId: 42 },
      "test-jwt-secret-for-middleware-coverage",
      { expiresIn: "1h" }
    );

    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const next = vi.fn();

    authMiddleware(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.userId).toBe(42);
  });
});

describe("generateToken", () => {
  it("generates a valid JWT token with userId", () => {
    const token = generateToken(7);
    const payload = jwt.verify(token, "test-jwt-secret-for-middleware-coverage");
    expect(payload.userId).toBe(7);
  });

  it("generates a token that expires in 30 days", () => {
    const token = generateToken(1);
    const payload = jwt.verify(token, "test-jwt-secret-for-middleware-coverage");
    expect(payload.exp).toBeDefined();
    expect(payload.exp - payload.iat).toBe(30 * 24 * 60 * 60);
  });
});
