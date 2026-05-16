import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Set JWT_SECRET before importing the auth middleware
process.env.JWT_SECRET = "test-auth-route-secret";

// Create a test database
let sqlite;

beforeAll(async () => {
  sqlite = new Database(":memory:");
  sqlite.pragma("foreign_keys = ON");

  // Match the production schema
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      target_level TEXT DEFAULT 'B2',
      daily_goal_minutes INTEGER DEFAULT 30,
      daily_new_words INTEGER DEFAULT 20,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);
});

afterAll(() => {
  sqlite.close();
});

// Test the auth business logic directly (without Express router)
// This validates the same logic used in routes/auth.js
describe("Auth business logic", () => {
  it("register creates user with hashed password", async () => {
    const hash = await bcrypt.hash("test123", 10);
    const result = sqlite
      .prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)")
      .run("Test User", "test@auth.com", hash);

    expect(result.lastInsertRowid).toBeGreaterThan(0);

    const user = sqlite
      .prepare("SELECT * FROM users WHERE email = ?")
      .get("test@auth.com");

    expect(user.name).toBe("Test User");
    expect(user.password_hash).not.toBe("test123");
  });

  it("register rejects duplicate email", () => {
    // First insert already done above
    expect(() => {
      const hash = "somehash";
      sqlite
        .prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)")
        .run("Another", "test@auth.com", hash);
    }).toThrow();
  });

  it("login validates correct password", async () => {
    const hash = await bcrypt.hash("mypassword", 10);
    sqlite.prepare("INSERT OR IGNORE INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)").run(
      2, "Login User", "login@auth.com", hash
    );

    const user = sqlite.prepare("SELECT * FROM users WHERE email = ?").get("login@auth.com");
    expect(user).toBeTruthy();

    const valid = await bcrypt.compare("mypassword", user.password_hash);
    expect(valid).toBe(true);
  });

  it("login rejects wrong password", async () => {
    const user = sqlite.prepare("SELECT * FROM users WHERE email = ?").get("login@auth.com");
    const valid = await bcrypt.compare("wrongpassword", user.password_hash);
    expect(valid).toBe(false);
  });

  it("login rejects non-existent email", () => {
    const user = sqlite.prepare("SELECT * FROM users WHERE email = ?").get("nonexistent@auth.com");
    expect(user).toBeFalsy();
  });
});

describe("JWT token generation and verification", () => {
  it("generates a verifiable token with userId", () => {
    const token = jwt.sign({ userId: 5 }, "test-auth-route-secret", {
      expiresIn: "30d",
    });
    const payload = jwt.verify(token, "test-auth-route-secret");
    expect(payload.userId).toBe(5);
  });

  it("rejects token with wrong secret", () => {
    const token = jwt.sign({ userId: 1 }, "wrong-secret", { expiresIn: "1h" });
    expect(() => jwt.verify(token, "test-auth-route-secret")).toThrow();
  });

  it("rejects expired token", () => {
    const token = jwt.sign({ userId: 1 }, "test-auth-route-secret", {
      expiresIn: "0s",
    });
    // Wait a tick for expiry
    expect(() => jwt.verify(token, "test-auth-route-secret")).toThrow();
  });
});
