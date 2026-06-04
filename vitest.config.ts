import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "happy-dom",
    include: ["packages/**/*.{test,spec}.{ts,tsx}"],
    exclude: [
      "**/node_modules/**",
      "**/.git/**",
      "tests/e2e/**",
      "**/*.e2e.{ts,tsx}",
      "**/playwright.config.{ts,js,mjs}",
    ],
    coverage: {
      provider: "v8",
      exclude: [
        "tests/e2e/**",
        "**/*.e2e.{ts,tsx}",
        "**/dist/**",
        "**/node_modules/**",
        "**/*.config.{ts,js,mjs}",
      ],
    },
  },
});
