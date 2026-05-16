import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    exclude: ["e2e/**", "node_modules/**"],
    include: ["src/**/*.test.js"],
    coverage: {
      provider: "istanbul",
      include: [
        "src/**/*.js",
      ],
      exclude: [
        "src/__tests__/**",
        "src/**/__tests__/**",
        "src/db/**",
        "src/index.js",
      ],
      reporter: ["text"],
    },
  },
});
