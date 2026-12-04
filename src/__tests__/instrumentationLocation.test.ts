/**
 * Guard for 1.11: Next.js only loads `instrumentation.ts` from the folder that holds `app/`.
 * This project uses `src/app`, so the file must live in `src/`. A root-level copy is silently
 * ignored: `register()` never runs, the server Sentry SDK is never initialised and
 * `onRequestError` is never called, so no server error reaches Sentry (only client ones do).
 */
import { existsSync, readFileSync } from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");

describe("instrumentation file location", () => {
  it("lives in src/ next to app/ (where Next.js looks for it)", () => {
    expect(existsSync(path.join(root, "src", "app"))).toBe(true);
    expect(existsSync(path.join(root, "src", "instrumentation.ts"))).toBe(true);
  });

  it("has no ignored copy at the project root", () => {
    for (const ext of ["ts", "js", "mjs"]) {
      expect(existsSync(path.join(root, `instrumentation.${ext}`))).toBe(false);
    }
  });

  it("registers the server/edge Sentry configs and exports onRequestError", () => {
    const src = readFileSync(path.join(root, "src", "instrumentation.ts"), "utf8");
    expect(src).toMatch(/export async function register\(/);
    expect(src).toContain('import("../sentry.server.config")');
    expect(src).toContain('import("../sentry.edge.config")');
    expect(src).toMatch(/captureRequestError as onRequestError/);
    for (const cfg of ["sentry.server.config.ts", "sentry.edge.config.ts"]) {
      expect(existsSync(path.join(root, cfg))).toBe(true);
    }
  });
});
