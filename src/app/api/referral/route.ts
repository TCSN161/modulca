import { NextRequest, NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { getAuthenticatedUser } from "@/shared/lib/api-auth";
import { getSupabaseServer } from "@/shared/lib/supabase-server";
import { REFERRAL, isBetaPeriod, isReferralEnabled, isReferralRewardsEnabled, referralLink } from "@/features/referral/rules";
import { getOrCreateReferralCode, getReferralStats } from "@/features/referral/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/referral — 4.07 referral page data. Auth: Bearer.
 * { enabled, rewardsEnabled, code, link, inBeta, rules: {...}, stats: { pending, activated, paid, rejected,
 *   monthsThisYear, monthsCap }, bonusPremiumUntil }. Counts only — never the friends' identities.
 * enabled:false (REFERRAL_ENABLED unset) → the UI hides the referral page.
 */
export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req);
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!isReferralEnabled()) return NextResponse.json({ enabled: false }, { headers: { "Cache-Control": "no-store" } });
  const sb = getSupabaseServer();
  if (!sb) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  try {
    const code = await getOrCreateReferralCode(sb, user.id);
    if (!code) return NextResponse.json({ enabled: false, reason: "migration" }, { headers: { "Cache-Control": "no-store" } });
    const [stats, prof] = await Promise.all([
      getReferralStats(sb, user.id),
      sb.from("profiles").select("bonus_premium_until").eq("id", user.id).maybeSingle(),
    ]);
    const origin = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
    return NextResponse.json(
      {
        enabled: true,
        rewardsEnabled: isReferralRewardsEnabled(),
        code,
        link: referralLink(origin, code),
        inBeta: isBetaPeriod(),
        rules: {
          friendTrialDays: REFERRAL.FRIEND_TRIAL_DAYS,
          activationWindowDays: REFERRAL.ACTIVATION_WINDOW_DAYS,
          activationHoldDays: REFERRAL.ACTIVATION_HOLD_DAYS,
          paidHoldDays: REFERRAL.PAID_HOLD_DAYS,
          maxMonthsPerYear: REFERRAL.MAX_MONTHS_PER_YEAR,
          maxPending: REFERRAL.MAX_PENDING,
        },
        stats,
        bonusPremiumUntil: (prof.data as { bonus_premium_until?: string | null } | null)?.bonus_premium_until ?? null,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    Sentry.captureException(e, { tags: { source: "referral" } });
    return NextResponse.json({ error: "Could not load referral data" }, { status: 500 });
  }
}
