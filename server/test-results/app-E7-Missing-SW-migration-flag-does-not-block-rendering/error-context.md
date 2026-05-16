# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.js >> E7: Missing SW migration flag does not block rendering
- Location: e2e\app.spec.js:248:1

# Error details

```
Error: page.goto: Navigation to "http://localhost:3001/#/login" is interrupted by another navigation to "http://localhost:3001/"
Call log:
  - navigating to "http://localhost:3001/#/login", waiting until "load"

```

# Test source

```ts
  157 |   await page.route("**/api/ai/**", (route) => {
  158 |     route.fulfill({
  159 |       status: 503,
  160 |       contentType: "application/json",
  161 |       body: JSON.stringify({ error: "AI 未配置" }),
  162 |     });
  163 |   });
  164 | 
  165 |   await login(page);
  166 |   await page.waitForTimeout(1000);
  167 | 
  168 |   // Go to writing page and try to submit
  169 |   await page.goto("/#/writing");
  170 |   await page.waitForTimeout(2000);
  171 | 
  172 |   // Page should still render (not white screen)
  173 |   await expect(page.locator(".lumen")).toBeVisible({ timeout: 5000 });
  174 | });
  175 | 
  176 | test("E3: Protected route redirects to login when unauthenticated", async ({ page }) => {
  177 |   // Clear any existing auth
  178 |   await page.goto("/#/vocab");
  179 |   await page.waitForTimeout(2000);
  180 | 
  181 |   // Should redirect to login
  182 |   const url = page.url();
  183 |   expect(url).toContain("#/login");
  184 | });
  185 | 
  186 | test("E4: 401 token expiry redirects to login", async ({ page }) => {
  187 |   // Set an invalid token and try to access protected page
  188 |   await page.goto("/");
  189 |   await page.evaluate(() => {
  190 |     localStorage.setItem("lumen_token", "invalid_expired_token");
  191 |   });
  192 |   await page.goto("/#/vocab");
  193 |   await page.waitForTimeout(3000);
  194 | 
  195 |   // Should redirect to login
  196 |   const url = page.url();
  197 |   expect(url).toContain("#/login");
  198 | });
  199 | 
  200 | test("E5: Rate limit shows appropriate response", async ({ page }) => {
  201 |   // First load a page so window.location.origin is available
  202 |   await page.goto("/#/login");
  203 |   await page.waitForTimeout(1000);
  204 | 
  205 |   // Hit the login endpoint many times to trigger rate limit
  206 |   let got429 = false;
  207 |   for (let i = 0; i < 15; i++) {
  208 |     const resp = await page.evaluate(async () => {
  209 |       const r = await fetch(window.location.origin + "/api/auth/login", {
  210 |         method: "POST",
  211 |         headers: { "Content-Type": "application/json" },
  212 |         body: JSON.stringify({ email: "test@test.com", password: "wrong" }),
  213 |       });
  214 |       return r.status;
  215 |     });
  216 |     if (resp === 429) {
  217 |       got429 = true;
  218 |       break;
  219 |     }
  220 |   }
  221 | 
  222 |   expect(got429).toBe(true);
  223 | });
  224 | 
  225 | // Bug 1 regression: weak password must show field-specific error
  226 | test("E6: Weak password registration shows field error", async ({ page }) => {
  227 |   await page.goto("/#/login");
  228 |   await page.waitForSelector('input[type="email"]', { timeout: 15000 });
  229 | 
  230 |   // Switch to register mode
  231 |   await page.click('button:has-text("注册")');
  232 |   await page.waitForTimeout(300);
  233 | 
  234 |   // Fill form with weak password
  235 |   await page.fill('input[placeholder="你的名字"]', "测试");
  236 |   await page.fill('input[type="email"]', `b1_${Date.now()}@test.com`);
  237 |   await page.fill('input[type="password"]', "123456");
  238 |   await page.click('button[type="submit"]');
  239 | 
  240 |   // Should see field-level error on password, NOT just generic error
  241 |   await page.waitForTimeout(1000);
  242 |   const body = await page.textContent("body");
  243 |   // Must contain specific password rule hints, not just generic "request failed"
  244 |   expect(body).toMatch(/至少.*8.*位|密码必须包含字母|密码必须包含数字|字母.*数字/);
  245 | });
  246 | 
  247 | // Bug 2 regression: page must render even with missing SW migration flag
  248 | test("E7: Missing SW migration flag does not block rendering", async ({ page }) => {
  249 |   // First load to set up localStorage state
  250 |   await page.goto("/");
  251 |   // Remove migration flag to simulate stale state
  252 |   await page.evaluate(() => {
  253 |     localStorage.removeItem("sw-migrated-1.0.2");
  254 |   });
  255 | 
  256 |   // Force a full page navigation so the SW script re-runs
> 257 |   await page.goto("/#/login");
      |              ^ Error: page.goto: Navigation to "http://localhost:3001/#/login" is interrupted by another navigation to "http://localhost:3001/"
  258 |   // Need a real page reload to trigger the SW script execution
  259 |   await page.reload();
  260 |   await page.waitForSelector('input[type="email"]', { timeout: 15000 });
  261 | 
  262 |   // Page must render with visible content — not black screen
  263 |   const body = await page.textContent("body");
  264 |   expect(body.length).toBeGreaterThan(10);
  265 |   expect(body).toMatch(/Lumen|登录|欢迎/);
  266 | 
  267 |   // After rendering, migration flag must be set
  268 |   const flagSet = await page.evaluate(() => {
  269 |     return localStorage.getItem("sw-migrated-1.0.2");
  270 |   });
  271 |   expect(flagSet).toBe("1");
  272 | });
  273 | 
```