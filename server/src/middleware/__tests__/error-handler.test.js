import { describe, it, expect, vi } from "vitest";
import { errorHandler } from "../error-handler.js";

function mockReq() {
  return { originalUrl: "/api/test", method: "GET", userId: null };
}

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

describe("errorHandler middleware", () => {
  it("returns 500 with structured JSON error", () => {
    const err = new Error("Something broke");
    const req = mockReq();
    const res = mockRes();

    errorHandler(err, req, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    const body = res.json.mock.calls[0][0];
    expect(body).toHaveProperty("error");
    expect(body).toHaveProperty("requestId");
    expect(body).not.toHaveProperty("stack");
  });

  it("includes requestId in response", () => {
    const err = new Error("test");
    const req = mockReq();
    const res = mockRes();

    errorHandler(err, req, res, vi.fn());

    const body = res.json.mock.calls[0][0];
    expect(body.requestId).toMatch(/^req_/);
  });

  it("handles errors without message", () => {
    const req = mockReq();
    const res = mockRes();

    errorHandler(undefined, req, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(500);
    const body = res.json.mock.calls[0][0];
    expect(body.error).toBeTruthy();
  });
});
