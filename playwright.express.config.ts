import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright config for the Express golden E2E (8.03) — desktop Chromium.
 *
 *   npx playwright test -c playwright.express.config.ts
 *
 * Starts its own `next dev` on port 3100 (stopped by Playwright at the end) with:
 * - demo mode: the Supabase env vars are set to "" so .env.local can't fill them
 *   (@next/env never overrides a variable that is already set) → localStorage
 *   auth + projects, no prod data touched;
 * - EXPRESS_ENABLED + NEXT_PUBLIC_EXPRESS_ENABLED = 1 (route + client flag);
 * - E2E_MOCK_RENDERS=1 → /api/ai-render answers a static PNG: 0 engine quota.
 *
 * Local without `npx playwright install chromium`: PW_CHANNEL=chrome (installed Chrome).
 * Never reuses a running server: it could be one without the mock.
 * Separate from playwright.config.ts (mobile smoke vs production) on purpose.
 */
const PORT = Number(process.env.E2E_PORT || 3100);

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: /express-.*\.spec\.ts/,
  timeout: 240_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { outputFolder: "playwright-report/express", open: "never" }]],
  outputDir: "test-results/express",
  use: {
    baseURL: `http://localhost:${PORT}`,
    actionTimeout: 15_000,
    navigationTimeout: 120_000, // first dev compile of a route is slow
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    locale: "en-US",
  },
  projects: [{
    name: "express-desktop",
    // PW_CHANNEL=chrome uses the installed Chrome when the bundled Chromium is not downloaded
    use: { ...devices["Desktop Chrome"], ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}) },
  }],
  webServer: {
    command: `npx next dev -p ${PORT}`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: false,
    timeout: 180_000,
    stdout: "ignore",
    stderr: "pipe",
    env: {
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      SUPABASE_SERVICE_ROLE_KEY: "",
      EXPRESS_ENABLED: "1",
      NEXT_PUBLIC_EXPRESS_ENABLED: "1",
      E2E_MOCK_RENDERS: "1",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
