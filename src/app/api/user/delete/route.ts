/**
 * DELETE /api/user/delete (soft-delete + 30-day grace)
 *
 * GDPR Article 17 (Right to erasure / "right to be forgotten").
 *
 * Behaviour:
 * 1. Soft-delete: sets `profiles.deleted_at = NOW()` (30-day grace period for recovery).
 * 2. Associated projects get `deleted_at = NOW()` (already soft-delete pattern).
 * 3. Sign-in is blocked (Supabase ban) and the request date is stored where only the server can write it.
 * 4. Every Stripe subscription that can still charge is cancelled at once (if customer exists).
 * 5. All sessions of the account are closed, on every device.
 * 6. After 30 days the daily job erases files + account (features/account-deletion, off until
 *    ACCOUNT_PURGE_ENABLED=1). Restore steps: docs/ACCOUNT_DELETION_RUNBOOK.md.
 *
 * Billing records retained per Romanian tax law (10 years via Stripe, not in our DB).
 *
 * Auth: requires authenticated session. User can only delete their own account.
 */

import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import * as Sentry from "@sentry/nextjs";
import { BAN_DURATION, canStillCharge, MARKER } from "@/features/account-deletion/rules";
import { getAccessToken, getAuthenticatedUser } from "@/shared/lib/api-auth";
import { getSupabaseServer } from "@/shared/lib/supabase-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key, { apiVersion: "2026-08-26.dahlia" });
}

export async function DELETE(req: NextRequest) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const sb = getSupabaseServer();
  if (!sb) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const now = new Date().toISOString();

  try {
    // 1. Fetch profile for Stripe customer reference
    const { data: profile } = await sb
      .from("profiles")
      .select("stripe_customer_id")
      .eq("id", user.id)
      .maybeSingle();

    const stripeCustomerId = (profile as { stripe_customer_id?: string } | null)?.stripe_customer_id;

    // 2. Soft-delete profile (keeps record for 30-day grace, enables undo)
    // Cast to Record because deleted_at column is added via migration
    // but Supabase typegen may lag behind schema changes.
    const profileUpdate: Record<string, unknown> = { deleted_at: now };
    const { error: profileErr } = await (sb.from("profiles") as unknown as {
      update: (v: Record<string, unknown>) => { eq: (c: string, v: string) => Promise<{ error: unknown }> };
    })
      .update(profileUpdate)
      .eq("id", user.id) as { error: { message: string } | null };

    if (profileErr) {
      Sentry.captureException(profileErr, { tags: { source: "user-delete" } });
      return NextResponse.json({ error: "Failed to mark account for deletion" }, { status: 500 });
    }

    // 2b. Block sign-in and stamp the request date. Without it the account would stay open and the daily
    // job would never erase it, so a failure undoes step 2 and the user can try again.
    const { error: banErr } = await sb.auth.admin.updateUserById(user.id, {
      ban_duration: BAN_DURATION,
      app_metadata: { [MARKER]: now },
    });
    if (banErr) {
      Sentry.captureException(banErr, { tags: { source: "user-delete", step: "block" } });
      await (sb.from("profiles") as unknown as {
        update: (v: Record<string, unknown>) => { eq: (c: string, v: string) => Promise<unknown> };
      }).update({ deleted_at: null }).eq("id", user.id);
      return NextResponse.json({ error: "Failed to mark account for deletion" }, { status: 500 });
    }

    // 3. Soft-delete all user projects
    const projectsUpdate: Record<string, unknown> = { deleted_at: now };
    const { error: projectsErr } = await (sb.from("projects") as unknown as {
      update: (v: Record<string, unknown>) => {
        eq: (c: string, v: string) => {
          is: (c: string, v: null) => Promise<{ error: { message: string } | null }>;
        };
      };
    })
      .update(projectsUpdate)
      .eq("user_id", user.id)
      .is("deleted_at", null);

    if (projectsErr) {
      Sentry.captureException(projectsErr, { tags: { source: "user-delete", step: "projects" } });
    }

    // 3b. Off the email list at once (6.05; only the caller's own verified address). Not part of the
    // 30-day grace: coming back means subscribing again. Never blocks the account deletion.
    if (user.email && user.emailConfirmedAt) {
      const { error: newsErr } = await sb.from("newsletter_subscribers").delete().eq("email", user.email.toLowerCase());
      // 42P01 / PGRST205 = migration 020 not applied yet: there is no list
      if (newsErr && !["42P01", "PGRST205"].includes(newsErr.code)) {
        Sentry.captureException(newsErr, { tags: { source: "user-delete", step: "newsletter" } });
      }
    }

    // 4. Cancel every subscription that can still charge: also trials and late payments. A failure does not
    // block the request; the daily job refuses to erase an account whose subscription is still alive.
    if (stripeCustomerId) {
      const stripe = getStripe();
      if (stripe) {
        try {
          const subs = await stripe.subscriptions.list({
            customer: stripeCustomerId,
            status: "all",
            limit: 100,
          });
          for (const sub of subs.data.filter((s) => canStillCharge(s.status))) {
            await stripe.subscriptions.cancel(sub.id);
          }
        } catch (stripeErr) {
          Sentry.captureException(stripeErr, { tags: { source: "user-delete", step: "stripe" } });
          // Non-blocking: user still gets deleted even if Stripe call fails
        }
      }
    }

    // 5. Close all sessions. The admin API wants the caller's access token here, not the user id.
    try {
      const token = getAccessToken(req);
      const { error: outErr } = token ? await sb.auth.admin.signOut(token, "global") : { error: new Error("no access token") };
      if (outErr) throw outErr;
    } catch (signOutErr) {
      Sentry.captureException(signOutErr, { tags: { source: "user-delete", step: "signout" } });
      // Non-blocking
    }

    return NextResponse.json({
      ok: true,
      message: "Account scheduled for deletion. You have 30 days to restore by contacting privacy@modulca.eu. After that, data will be permanently erased.",
      grace_period_days: 30,
      scheduled_at: now,
    });
  } catch (err) {
    console.error("[user/delete] Unexpected error:", err);
    Sentry.captureException(err, { tags: { source: "user-delete" } });
    return NextResponse.json({ error: "Deletion failed" }, { status: 500 });
  }
}
