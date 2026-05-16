import { test, expect } from "@playwright/test";

const SNAPSHOT_PAGES = [
  "/#/login",
  "/#/",
  "/#/vocab",
  "/#/reading",
  "/#/listening",
  "/#/speaking",
  "/#/writing",
  "/#/mistakes",
  "/#/stats",
  "/#/settings",
  "/#/favorites",
];

async function setupPage(page, path, theme) {
  // Navigate first to set origin
  await page.goto("/");
  // Set theme
  if (theme === "dark") {
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "dark");
    });
  } else if (theme === "light") {
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "light");
    });
  }

  // Login
  await page.goto("/#/login");
  await page.waitForSelector('input[type="email"]', { timeout: 15000 }).catch(() => {});
  await page.fill('input[type="email"]', "demo@lumen.app");
  await page.fill('input[type="password"]', "123456");
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2000);

  // Navigate to target
  await page.goto(path);
  await page.waitForTimeout(2000);
}

test.describe("Visual Regression", () => {
  for (const path of SNAPSHOT_PAGES) {
    const name = path.replace(/^\/#\//, "").replace(/\//g, "-") || "dashboard";

    test(`Snapshot: ${name} light theme`, async ({ page }) => {
      await page.route("**/api/ai/**", (route) => {
        route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "AI 未配置" }) });
      });
      await setupPage(page, path, "light");
      await expect(page).toHaveScreenshot(`${name}-light.png`, { fullPage: true, maxDiffPixelRatio: 0.1 });
    });

    test(`Snapshot: ${name} dark theme`, async ({ page }) => {
      await page.route("**/api/ai/**", (route) => {
        route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "AI 未配置" }) });
      });
      await setupPage(page, path, "dark");
      await expect(page).toHaveScreenshot(`${name}-dark.png`, { fullPage: true, maxDiffPixelRatio: 0.1 });
    });
  }
});
