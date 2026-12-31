/**
 * GET /api/cron/billing-daily — 4.07, daily (vercel.json). Auth: `Authorization: Bearer $CRON_SECRET`.
 *
 * 1. Payment grace: paid tier whose 14-day grace ended while the subscription is still past_due/unpaid → tier free.
 * 2. Plan limits (only PLAN_LIMITS_ENFORCE=1): sync locks for free users whose promo / bonus may have ended.
 * 3. Referrals (only REFERRAL_ENABLED=1): detect activation; rewards only with REFERRAL_REWARDS_ENABLED=1.
 *    Stripe balance credits only with a TEST key (sk_test_/rk_test_), never live.
 * 4. Purge referral IP hashes older than 30 days.
 * 5. Inactivity: DRY RUN report only (counts + masked samples). Sends nothing, deletes nothing, writes no markers.
 * 6. Account deletions past the 30-day grace: report only; erases with ACCOUNT_PURGE_ENABLED=1 (features/account-deletion).
 * 7. Retention: AI log and picture cache after 90 days, trashed projects after 30: counts only; deletes with
 *    RETENTION_PURGE_ENABLED=1 (features/retention).
 * `?dry=1` → no writes at all (report only).
 */

import { NextResponse, type NextRequest } from "next/server";
import Stripe from "stripe";
import { getSupabaseServer } from "@/shared/lib/supabase-server";
import { maskEmail } from "@/features/beta/promoExpiry";
import { PAYMENT_GRACE_DAYS } from "../../stripe/billing";
import { isPlanLimitsEnforced } from "@/features/plan-limits/locks";
import { isMissingSchema, syncPlanLimits } from "@/features/plan-limits/server";
import { candidateCutoff, inactivityStage, type InactivityStage } from "@/features/plan-limits/inactivity";
import { isStripeTestKey } from "@/features/referral/rules";
import { processReferrals, type StripeLike } from "@/features/referral/server";
import { countStates, runAccountPurge } from "@/features/account-deletion/purge";
import { isPurgeEnabled } from "@/features/account-deletion/rules";
import { isRetentionEnabled, runRetention } from "@/features/retention/purge";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorized(req: NextRequest): boolean | null {
  const secret = process.env.CRON_SECRET;
  if (!secret) return null;
  return req.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(req: NextRequest) {
  const auth = authorized(req);
  if (auth === null) return NextResponse.json({ error: "CRON_SECRET not configured" }, { status: 503 });
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = getSupabaseServer() as any;
  if (!sb) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  const now = new Date();
  const dry = req.nextUrl.searchParams.get("dry") === "1";
  const report: Record<string, unknown> = { at: now.toISOString(), dry };

  // 1. payment grace ended
  const graceCut = new Date(now.getTime() - PAYMENT_GRACE_DAYS * 86_400_000).toISOString();
  const graceQ = await sb
    .from("profiles")
    .select("id")
    .in("subscription_status", ["past_due", "unpaid"])
    .neq("tier", "free")
    .lt("payment_failed_at", graceCut)
    .limit(200);
  const graceIds: string[] = graceQ.error ? [] : (graceQ.data ?? []).map((r: { id: string }) => r.id);
  if (!dry && graceIds.length) {
    const upd = await sb.from("profiles").update({ tier: "free" }).in("id", graceIds);
    if (upd.error) report.graceError = upd.error.message;
  }
  report.grace = graceQ.error
    ? { skipped: isMissingSchema(graceQ.error) ? "migration 017 not applied" : graceQ.error.message }
    : { downgraded: dry ? 0 : graceIds.length, due: graceIds.length };

  // 2. plan limits
  if (isPlanLimitsEnforced() && !dry) {
    const cand = await sb
      .from("profiles")
      .select("id")
      .eq("tier", "free")
      .or("beta_invited_at.not.is.null,bonus_premium_until.not.is.null,plan_max_projects.not.is.null")
      .limit(300);
    const ids = new Set<string>([...graceIds, ...((cand.data ?? []) as { id: string }[]).map((r) => r.id)]);
    let applied = 0;
    let errors = 0;
    for (const id of ids) {
      try {
        const r = await syncPlanLimits(sb, id, now);
        if (r.applied) applied++;
      } catch {
        errors++;
      }
    }
    report.planLimits = cand.error ? { skipped: cand.error.message } : { checked: ids.size, applied, errors };
  } else {
    report.planLimits = { skipped: dry ? "dry run" : "PLAN_LIMITS_ENFORCE off" };
  }

  // 3. referrals
  const key = process.env.STRIPE_SECRET_KEY;
  const testKey = isStripeTestKey(key);
  const stripe = testKey && key ? (new Stripe(key, { apiVersion: "2026-08-26.dahlia" }) as unknown as StripeLike) : null;
  report.referrals = await processReferrals(sb, { now, stripe, stripeTestKey: testKey, dryRun: dry });

  // 4. IP hash purge
  if (!dry) {
    const purge = await sb.rpc("purge_referral_ip_hashes");
    report.ipHashesPurged = purge.error ? `skipped: ${purge.error.message}` : purge.data;
  }

  // 5. inactivity dry run
  const inact = await sb.rpc("inactivity_candidates", { p_before: candidateCutoff(now).toISOString(), p_limit: 500 });
  if (inact.error) {
    report.inactivity = { mode: "dry-run", skipped: isMissingSchema(inact.error) ? "migration 017 not applied" : inact.error.message };
  } else {
    const counts: Record<InactivityStage, number> = { warn_90d: 0, warn_30d: 0, warn_7d: 0, deletion_due: 0, active: 0 };
    const samples: { email: string; stage: InactivityStage; lastActive: string }[] = [];
    for (const r of (inact.data ?? []) as { email: string | null; last_active: string }[]) {
      const st = inactivityStage(r.last_active, now);
      counts[st]++;
      if (samples.length < 20 && st !== "active") samples.push({ email: maskEmail(r.email ?? "?@?"), stage: st, lastActive: r.last_active });
    }
    report.inactivity = { mode: "dry-run", note: "no emails sent, nothing deleted", counts, samples };
  }

  // 6. account deletions (last: a slow run must not hold back the jobs above)
  const purge = await runAccountPurge(sb, {
    now,
    execute: !dry && isPurgeEnabled(),
    stripe: key ? new Stripe(key, { apiVersion: "2026-08-26.dahlia" }) : null,
  });
  report.accountDeletions = purge;
  if (purge.accounts.length) console.log("[billing-daily] account deletions:", purge.mode, countStates(purge));

  // 7. retention
  report.retention = await runRetention(sb, { now, execute: !dry && isRetentionEnabled() });

  return NextResponse.json(report, { headers: { "Cache-Control": "no-store" } });
}
