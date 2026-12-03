/**
 * One-off Sentry check (1.10 follow-up, MAIN 1.06, 2026-12-04).
 *
 * Off by default: answers 404 unless SENTRY_TEST_ROUTE=1 is set in the environment.
 * When on, GET throws a plain error so `captureRequestError` (instrumentation.ts) reports it to Sentry,
 * which proves that server errors reach Sentry from prod and that source maps resolve the file name.
 * Turn the env flag off again right after the check.
 */
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET(): NextResponse {
  if (process.env.SENTRY_TEST_ROUTE !== "1") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  throw new Error(`Sentry test 1.10 (${new Date().toISOString()})`);
}
