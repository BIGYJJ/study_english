import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30000,
  retries: 1,
  use: {
    baseURL: "http://localhost:3001",
    headless: true,
    viewport: { width: 1280, height: 720 },
  },
  webServer: {
    command: "node src/index.js",
    port: 3001,
    cwd: ".",
    reuseExistingServer: true,
    timeout: 10000,
  },
});
