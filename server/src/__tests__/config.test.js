import { describe, it, expect, beforeEach, vi } from "vitest";

// We need to test that config does NOT use a hardcoded fallback for JWT_SECRET
// This test verifies the fix for T2

describe("config", () => {
  beforeEach(() => {
    vi.resetModules();
    delete process.env.JWT_SECRET;
  });

  it("does not use a hardcoded fallback for JWT_SECRET", async () => {
    const { config } = await import("../config.js");
    // After fix: jwtSecret should be undefined (not a hardcoded string) when env var is missing
    expect(config.jwtSecret).not.toBe("lumen-dev-secret");
  });

  it("uses JWT_SECRET from environment when set", async () => {
    process.env.JWT_SECRET = "my-secure-secret";
    const { config } = await import("../config.js");
    expect(config.jwtSecret).toBe("my-secure-secret");
  });
});
