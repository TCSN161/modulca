/**
 * GET /api/admin/account-deletions — what the daily account purge would do now. Admins only.
 * Always report-only, whatever ACCOUNT_PURGE_ENABLED says: opening the page never deletes anything.
 */
import { NextResponse, type NextRequest } from "next/server";
import Stripe from "stripe";
import { runAccountPurge } from "@/features/account-deletion/purge";
import { isPurgeEnabled } from "@/features/account-deletion/rules";
import { isAdminRequest } from "@/shared/server/admin";
import { getSupabaseServer } from "@/shared/lib/supabase-server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(req: NextRequest) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Admin account required" }, { status: 403, headers: NO_STORE });
  }
  const sb = getSupabaseServer();
  if (!sb) return NextResponse.json({ error: "Supabase not configured" }, { status: 503, headers: NO_STORE });
  const key = process.env.STRIPE_SECRET_KEY;
  const stripe = key ? new Stripe(key, { apiVersion: "2026-08-26.dahlia" }) : null;
  const report = await runAccountPurge(sb, { now: new Date(), execute: false, stripe });
  return NextResponse.json({ purgeEnabled: isPurgeEnabled(), ...report }, { headers: NO_STORE });
}
