import { defineConfig } from "vitest/config";
import fs from "fs";
import path from "path";

// Run: npx vitest run --config src/__e2e__/e2e.config.ts  (needs .env.local with Stripe TEST + Supabase service role)
const ROOT = path.resolve(__dirname, "../..");

// Load .env.local into process.env (values never printed).
for (const line of fs.readFileSync(path.join(ROOT, ".env.local"), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)\s*=\s*(.*)$/);
  if (!m) continue;
  let v = m[2].trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
  if (!(m[1] in process.env)) process.env[m[1]] = v;
}
// No email may leave this test.
delete process.env.RESEND_API_KEY;
// Flags ON only inside this process.
process.env.REFERRAL_ENABLED = "1";
process.env.REFERRAL_REWARDS_ENABLED = "1";
process.env.PLAN_LIMITS_ENFORCE = "1";
process.env.BETA_PERIOD_ENDS = "2026-01-01"; // post-beta path → 30-day trial
process.env.CRON_SECRET = "e2e-" + Math.random().toString(36).slice(2);

export default defineConfig({
  root: ROOT,
  test: {
    environment: "node",
    include: ["src/__e2e__/**/*.e2e.ts"],
    testTimeout: 120_000,
    hookTimeout: 180_000,
    fileParallelism: false,
  },
  resolve: { alias: { "@": path.join(ROOT, "src") } },
});
