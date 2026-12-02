/**
 * GET /api/cron/promo-expiry — BUG-B2-04, daily (vercel.json crons, Hobby = 1/day). Chat 4, session 4.06.
 *
 * Emails invited free users 7 days before the 3-month beta promo ends and on the day it ends.
 * Server-only, service role. Auth: `Authorization: Bearer $CRON_SECRET` (Vercel sends it for crons).
 *
 * SENDING IS OFF BY DEFAULT. It is a dry run (logs + JSON report, nothing sent, no markers written) unless
 * ALL hold: PROMO_EXPIRY_EMAILS=1, PROMO_EXPIRY_TEMPLATES_APPROVED=true (Costin approved the texts),
 * RESEND_API_KEY set, table promo_expiry_emails exists (migration 016). See decideMode().
 */

import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServer } from "@/shared/lib/supabase-server";
import { sendEmail, isEmailConfigured } from "@/shared/lib/email";
import {
  selectPromoEmails,
  invitedAtWindow,
  decideMode,
  maskEmail,
  type PromoProfileRow,
} from "@/features/beta/promoExpiry";
import { renderPromoExpiryEmail, PROMO_EXPIRY_TEMPLATES_APPROVED } from "@/features/beta/promoExpiryEmails";

export const dynamic = "force-dynamic";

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
  const win = invitedAtWindow(now);

  // "*" so a missing optional column never errors; a missing beta_invited_at (pre-013) does → skip.
  const { data: rows, error: rowsErr } = await sb
    .from("profiles")
    .select("*")
    .eq("tier", "free")
    .gte("beta_invited_at", win.from)
    .lte("beta_invited_at", win.to);
  if (rowsErr) {
    console.warn("[promo-expiry] profiles query failed (migration 013 applied?):", rowsErr.message);
    return NextResponse.json({ mode: "skipped", reason: `profiles query failed: ${rowsErr.message}` });
  }
  const profiles = (rows ?? []) as PromoProfileRow[];

  // Markers (migration 016). Missing table → dry run only.
  const sent = new Set<string>();
  let markersAvailable = true;
  if (profiles.length > 0) {
    const { data: marks, error: markErr } = await sb
      .from("promo_expiry_emails")
      .select("user_id, kind")
      .in("user_id", profiles.map((p) => p.id));
    if (markErr) {
      markersAvailable = false;
      console.warn("[promo-expiry] promo_expiry_emails unreadable (migration 016 applied?):", markErr.message);
    } else {
      for (const m of (marks ?? []) as { user_id: string; kind: string }[]) sent.add(`${m.user_id}|${m.kind}`);
    }
  }

  const candidates = selectPromoEmails(profiles, sent, now);
  const gate = decideMode({
    envFlag: process.env.PROMO_EXPIRY_EMAILS,
    templatesApproved: PROMO_EXPIRY_TEMPLATES_APPROVED,
    emailConfigured: isEmailConfigured,
    markersAvailable,
  });

  const report: { userId: string; to: string; kind: string; locale: string; daysLeft: number; result: string }[] = [];

  for (const c of candidates) {
    const line = { userId: c.userId, to: maskEmail(c.email), kind: c.kind, locale: c.locale ?? "ro+en+nl", daysLeft: c.daysLeft, result: "" };
    if (gate.mode === "dry-run") {
      line.result = "would-send";
      console.log(`[promo-expiry] DRY RUN would send ${c.kind} to ${line.to} (user ${c.userId}, ${c.daysLeft}d left)`);
      report.push(line);
      continue;
    }

    // Claim the marker first (insert-if-absent) so two overlapping runs never double-send.
    const { data: claimed, error: claimErr } = await sb
      .from("promo_expiry_emails")
      .upsert({ user_id: c.userId, kind: c.kind, invited_at: c.invitedAt }, { onConflict: "user_id,kind", ignoreDuplicates: true })
      .select("user_id");
    if (claimErr) {
      line.result = `marker-error: ${claimErr.message}`;
      report.push(line);
      continue;
    }
    if (!claimed || claimed.length === 0) {
      line.result = "already-sent";
      report.push(line);
      continue;
    }

    const { subject, html } = renderPromoExpiryEmail(c);
    const res = await sendEmail({ to: c.email, subject, html });
    if (res.success) {
      line.result = "sent";
    } else {
      // Give the slot back so tomorrow's run retries.
      await sb.from("promo_expiry_emails").delete().eq("user_id", c.userId).eq("kind", c.kind);
      line.result = `send-failed: ${"reason" in res ? res.reason : "unknown"}`;
    }
    report.push(line);
  }

  return NextResponse.json({
    mode: gate.mode,
    reason: gate.reason,
    checkedProfiles: profiles.length,
    candidates: report.length,
    report,
  });
}
