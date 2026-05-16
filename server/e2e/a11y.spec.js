import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PAGES = [
  { path: "/#/login", name: "Login" },
  { path: "/#/", name: "Dashboard" },
  { path: "/#/vocab", name: "Vocab" },
  { path: "/#/vocab/review", name: "VocabReview" },
  { path: "/#/reading", name: "Reading" },
  { path: "/#/listening", name: "Listening" },
  { path: "/#/speaking", name: "Speaking" },
  { path: "/#/writing", name: "Writing" },
  { path: "/#/mistakes", name: "Mistakes" },
  { path: "/#/stats", name: "Stats" },
  { path: "/#/settings", name: "Settings" },
  { path: "/#/favorites", name: "Favorites" },
];

async function loginAndGo(page, path) {
  await page.goto("/#/login");
  await page.waitForSelector('input[type="email"]', { timeout: 15000 });
  await page.fill('input[type="email"]', "demo@lumen.app");
  await page.fill('input[type="password"]', "123456");
  await page.click('button[type="submit"]');
  await page.waitForTimeout(2000);
  await page.goto(path);
  await page.waitForTimeout(2000);
}

test.describe("Accessibility Audit", () => {
  for (const { path, name } of PAGES) {
    test(`A11Y: ${name} should have 0 critical/serious violations`, async ({ page }) => {
      // Mock AI to avoid external calls
      await page.route("**/api/ai/**", (route) => {
        route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "AI 未配置" }) });
      });

      const needsAuth = path !== "/#/login";
      if (needsAuth) {
        await loginAndGo(page, path);
      } else {
        await page.goto(path);
        await page.waitForTimeout(2000);
      }

      // Run axe
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

      const violations = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      );

      if (violations.length > 0) {
        console.log(`\n${name} violations:`);
        for (const v of violations) {
          console.log(`  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes)`);
        }
      }

      expect(violations.length).toBe(0);
    });
  }
});
