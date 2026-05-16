import { describe, it, expect, vi } from "vitest";
import { validate } from "../validation.js";
import { z } from "zod";

function mockReq(body, params = {}) {
  return { body, params };
}

function mockRes() {
  const res = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
}

const testSchema = z.object({
  name: z.string().min(1),
  age: z.number().int().min(0).max(150),
});

const testParamSchema = z.object({
  id: z.string().regex(/^\d+$/, "id must be numeric"),
});

describe("validate middleware", () => {
  it("calls next() for valid body", () => {
    const req = mockReq({ name: "Alice", age: 30 });
    const res = mockRes();
    const next = vi.fn();

    validate(testSchema)(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  it("returns 400 for invalid body", () => {
    const req = mockReq({ name: "", age: 30 });
    const res = mockRes();
    const next = vi.fn();

    validate(testSchema)(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: expect.any(String) })
    );
  });

  it("returns field-level errors for invalid body", () => {
    const req = mockReq({ name: "", age: -5 });
    const res = mockRes();
    const next = vi.fn();

    validate(testSchema)(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    const call = res.json.mock.calls[0][0];
    expect(call.error).toBeTruthy();
    expect(call.fields).toBeTruthy();
  });

  it("validates req.params when useParams=true", () => {
    const req = mockReq({}, { id: "abc" });
    const res = mockRes();
    const next = vi.fn();

    validate(testParamSchema, { useParams: true })(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("passes valid params through", () => {
    const req = mockReq({}, { id: "123" });
    const res = mockRes();
    const next = vi.fn();

    validate(testParamSchema, { useParams: true })(req, res, next);

    expect(next).toHaveBeenCalled();
  });
});
