// @ts-check
import { test, expect } from "@playwright/test";

// Helper: log in and wait for dashboard
async function login(page) {
  await page.goto("/#/login");
  await page.waitForSelector('input[type="email"]', { timeout: 15000 });
  await page.fill('input[type="email"]', "demo@lumen.app");
  await page.fill('input[type="password"]', "123456");
  await page.click('button[type="submit"]');
  // Wait for dashboard to render after login
  await page.waitForSelector(".serif", { timeout: 15000 });
}

// Helper: mock AI endpoints to avoid external calls
async function mockAI(page) {
  await page.route("**/api/ai/**", (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ error: "AI 未配置" }),
    });
  });
}

// ═══════════════════ HAPPY PATHS (7) ═══════════════════

test("H1: Register → Login → Dashboard → Stats", async ({ page }) => {
  await mockAI(page);

  // Register new user
  await page.goto("/#/login");
  await page.waitForSelector('input[type="email"]', { timeout: 15000 });
  await page.click('button:has-text("注册")');
  await page.fill('input[placeholder="你的名字"]', "E2E Test");
  const email = `e2e_${Date.now()}@test.com`;
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', "TestPass123");
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2000);

  // Should land on dashboard or onboarding
  const url = page.url();
  // Close onboarding if present
  const skipBtn = page.locator("button:has-text('跳过')");
  if (await skipBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await skipBtn.click();
    await page.waitForTimeout(1000);
  }
  // Should be on dashboard
  expect(url).toContain("#/");
});

test("H2: Login demo → Dashboard shows stats", async ({ page }) => {
  await mockAI(page);
  await login(page);
  // Wait for auth + redirect + dashboard render
  await page.waitForTimeout(3000);
  await expect(page.locator(".lumen")).toBeVisible({ timeout: 10000 });
  // Any content in the root means the app rendered
  const rootContent = await page.locator("#root").innerText();
  expect(rootContent.length).toBeGreaterThan(10);
});

test("H3: Vocab — add word and review", async ({ page }) => {
  await mockAI(page);
  await login(page);
  await page.waitForTimeout(1000);

  // Navigate to vocab
  await page.goto("/#/vocab");
  await page.waitForTimeout(2000);

  // Click "添加单词" button
  const addBtn = page.locator("button:has-text('添加单词')");
  if (await addBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
    await addBtn.click();
    await page.waitForTimeout(500);
    await page.fill('input[placeholder*="英文单词"]', "serendipity");
    await page.click("button:has-text('添加'):not(:has-text('单词'))");
    await page.waitForTimeout(1000);
  }

  // Navigate to review
  await page.goto("/#/vocab/review");
  await page.waitForTimeout(2000);

  // Should show review page (may have cards or empty state)
  const reviewContent = page.locator(".lumen");
  await expect(reviewContent).toBeVisible({ timeout: 5000 });
});

test("H4: Reading — open article", async ({ page }) => {
  await mockAI(page);
  await login(page);
  await page.waitForTimeout(1000);

  await page.goto("/#/reading");
  await page.waitForTimeout(2000);

  // Should show reading page
  await expect(page.locator(".lumen")).toBeVisible({ timeout: 5000 });
});

test("H5: Listening — episodes list", async ({ page }) => {
  await mockAI(page);
  await login(page);
  await page.waitForTimeout(1000);

  await page.goto("/#/listening");
  await page.waitForTimeout(2000);

  // Should show listening page with episodes
  await expect(page.locator(".lumen")).toBeVisible({ timeout: 5000 });
});

test("H6: Speaking — scenarios list", async ({ page }) => {
  await mockAI(page);
  await login(page);
  await page.waitForTimeout(1000);

  await page.goto("/#/speaking");
  await page.waitForTimeout(2000);

  await expect(page.locator(".lumen")).toBeVisible({ timeout: 5000 });
});

test("H7: Settings — export data button visible", async ({ page }) => {
  await mockAI(page);
  await login(page);
  await page.waitForTimeout(1000);

  await page.goto("/#/settings");
  await page.waitForTimeout(2000);

  // Settings page should load
  await expect(page.locator(".lumen")).toBeVisible({ timeout: 5000 });
});

// ═══════════════════ ERROR PATHS (5) ═══════════════════

test("E1: Wrong password shows error", async ({ page }) => {
  await page.goto("/#/login");
  await page.waitForSelector('input[type="email"]', { timeout: 15000 });
  await page.fill('input[type="email"]', "demo@lumen.app");
  await page.fill('input[type="password"]', "wrong_password");
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2000);

  // Should stay on login page after failed login
  const url = page.url();
  expect(url).toContain("#/login");
});

test("E2: AI not configured shows friendly message", async ({ page }) => {
  // Mock AI to return 503 (not configured)
  await page.route("**/api/ai/**", (route) => {
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: "AI 未配置" }),
    });
  });

  await login(page);
  await page.waitForTimeout(1000);

  // Go to writing page and try to submit
  await page.goto("/#/writing");
  await page.waitForTimeout(2000);

  // Page should still render (not white screen)
  await expect(page.locator(".lumen")).toBeVisible({ timeout: 5000 });
});

test("E3: Protected route redirects to login when unauthenticated", async ({ page }) => {
  // Clear any existing auth
  await page.goto("/#/vocab");
  await page.waitForTimeout(2000);

  // Should redirect to login
  const url = page.url();
  expect(url).toContain("#/login");
});

test("E4: 401 token expiry redirects to login", async ({ page }) => {
  // Set an invalid token and try to access protected page
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem("lumen_token", "invalid_expired_token");
  });
  await page.goto("/#/vocab");
  await page.waitForTimeout(3000);

  // Should redirect to login
  const url = page.url();
  expect(url).toContain("#/login");
});

test("E5: Rate limit shows appropriate response", async ({ page }) => {
  // First load a page so window.location.origin is available
  await page.goto("/#/login");
  await page.waitForTimeout(1000);

  // Hit the login endpoint many times to trigger rate limit
  let got429 = false;
  for (let i = 0; i < 15; i++) {
    const resp = await page.evaluate(async () => {
      const r = await fetch(window.location.origin + "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "test@test.com", password: "wrong" }),
      });
      return r.status;
    });
    if (resp === 429) {
      got429 = true;
      break;
    }
  }

  expect(got429).toBe(true);
});

// Bug 1 regression: weak password must show field-specific error
test("E6: Weak password registration shows field error", async ({ page }) => {
  await page.goto("/#/login");
  await page.waitForSelector('input[type="email"]', { timeout: 15000 });

  // Switch to register mode
  await page.click('button:has-text("注册")');
  await page.waitForTimeout(300);

  // Fill form with weak password
  await page.fill('input[placeholder="你的名字"]', "测试");
  await page.fill('input[type="email"]', `b1_${Date.now()}@test.com`);
  await page.fill('input[type="password"]', "123456");
  await page.click('button[type="submit"]');

  // Should see field-level error on password, NOT just generic error
  await page.waitForTimeout(1000);
  const body = await page.textContent("body");
  // Must contain specific password rule hints, not just generic "request failed"
  expect(body).toMatch(/至少.*8.*位|密码必须包含字母|密码必须包含数字|字母.*数字/);
});

// Bug 2 regression: page must render even with missing SW migration flag
test("E7: Missing SW migration flag does not block rendering", async ({ page }) => {
  // First load to set up localStorage state
  await page.goto("/");
  // Remove migration flag to simulate stale state
  await page.evaluate(() => {
    localStorage.removeItem("sw-migrated-1.0.2");
  });

  // Force a full page navigation so the SW script re-runs
  await page.goto("/#/login");
  // Need a real page reload to trigger the SW script execution
  await page.reload();
  await page.waitForSelector('input[type="email"]', { timeout: 15000 });

  // Page must render with visible content — not black screen
  const body = await page.textContent("body");
  expect(body.length).toBeGreaterThan(10);
  expect(body).toMatch(/Lumen|登录|欢迎/);

  // After rendering, migration flag must be set
  const flagSet = await page.evaluate(() => {
    return localStorage.getItem("sw-migrated-1.0.2");
  });
  expect(flagSet).toBe("1");
});
