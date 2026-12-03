/**
 * Referral server I/O (4.07). Service role only — import from API routes, never from the browser.
 * Every function tolerates a database without migration 017 (missing table / column → no-op result).
 * Rules live in ./rules.ts (pure, tested).
 */

import { getTierConfig } from "@/features/auth/types";
import { hasLiveSubscription, isCompAccount, type BillingProfile } from "@/app/api/stripe/billing";
import { isMissingSchema } from "@/features/plan-limits/server";
import {
  REFERRAL,
  activationWindowOpen,
  decideActivationReward,
  decideAttach,
  decideFriendGrant,
  decidePaidReward,
  friendTrialUntil,
  generateReferralCode,
  hashEmail,
  hashIp,
  isBetaPeriod,
  isReferralEnabled,
  isReferralRewardsEnabled,
  normalizeReferralCode,
  premiumMonthCreditCents,
  projectHasModule,
  summarizeReferrals,
  type AttachReason,
  type FriendGrant,
  type ReferralRow,
  type ReferralStats,
  type ReferrerState,
} from "./rules";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Sb = any;

interface ProfileRow extends BillingProfile {
  id: string;
  referral_code?: string | null;
  referred_by?: string | null;
  email_normalized_hash?: string | null;
  stripe_customer_id?: string | null;
}

/* ── Claim-time hook (sign-up / every login) ─────────────────────────────── */

export interface ClaimReferralResult {
  /** The stored code was handled for good (accepted or definitively rejected) → the browser may drop it. */
  refConsumed: boolean;
  reason: AttachReason | null;
  friendGrant: FriendGrant;
  /** Columns the claim route writes on profiles (service role). */
  profilePatch: Record<string, string | null>;
}

export async function handleReferralAtClaim(
  sb: Sb,
  input: {
    userId: string;
    email: string | null;
    emailVerified: boolean;
    profile: (ProfileRow & { created_at: string | null }) | null;
    ref: string | null;
    ip: string | null;
    now?: Date;
    env?: Record<string, string | undefined>;
  },
): Promise<ClaimReferralResult> {
  const now = input.now ?? new Date();
  const env = input.env ?? process.env;
  const out: ClaimReferralResult = { refConsumed: false, reason: null, friendGrant: "none", profilePatch: {} };
  if (!isReferralEnabled(env) || !input.profile) return out;

  const emailHash = hashEmail(input.email);
  if (emailHash && !("email_normalized_hash" in input.profile)) return out; // 017 not applied
  if (emailHash && input.profile.email_normalized_hash !== emailHash) out.profilePatch.email_normalized_hash = emailHash;

  const existing = await sb
    .from("referrals")
    .select("id, status, referrer_id, created_at")
    .eq("referee_id", input.userId)
    .maybeSingle();
  if (existing.error) {
    if (!isMissingSchema(existing.error)) console.warn("[referral] lookup failed:", existing.error.message);
    return out;
  }
  let row = existing.data as Pick<ReferralRow, "id" | "status" | "referrer_id" | "created_at"> | null;

  const code = normalizeReferralCode(input.ref);
  if (!row && input.ref) {
    if (!code) {
      out.refConsumed = true;
      out.reason = "invalid_code";
    } else {
      const res = await attach(sb, input, code, emailHash, now);
      out.refConsumed = res.consumed;
      out.reason = res.reason;
      row = res.row;
      if (res.row && res.reason === "accepted") out.profilePatch.referred_by = res.row.referrer_id;
    }
  } else if (row && input.ref) {
    out.refConsumed = true;
    out.reason = "already_referred";
  }

  if (row && row.status === "signed_up" && input.emailVerified) {
    const upd = await sb
      .from("referrals")
      .update({ status: "verified", verified_at: now.toISOString() })
      .eq("id", row.id)
      .eq("status", "signed_up");
    if (!upd.error) {
      const grant = decideFriendGrant({
        emailVerified: true,
        inBeta: isBetaPeriod(env, now),
        alreadyInvited: !!input.profile.beta_invited_at,
        storedTier: input.profile.tier,
        bonusPremiumUntil: input.profile.bonus_premium_until ?? null,
      });
      out.friendGrant = grant;
      if (grant === "beta_invite") out.profilePatch.beta_invited_at = now.toISOString();
      if (grant === "trial") out.profilePatch.bonus_premium_until = friendTrialUntil(now);
    }
  }
  return out;
}

async function attach(
  sb: Sb,
  input: { userId: string; email: string | null; profile: (ProfileRow & { created_at: string | null }) | null; ip: string | null },
  code: string,
  emailHash: string | null,
  now: Date,
): Promise<{ consumed: boolean; reason: AttachReason; row: Pick<ReferralRow, "id" | "status" | "referrer_id" | "created_at"> | null }> {
  const ref = await sb.from("profiles").select("id").eq("referral_code", code).maybeSingle();
  if (ref.error) return { consumed: false, reason: "invalid_code", row: null };
  const referrerId = (ref.data as { id: string } | null)?.id ?? null;

  const since = new Date(now.getTime() - 86_400_000).toISOString();
  const ipHash = hashIp(input.ip);
  const [pending, sameCode, sameIp, seen] = await Promise.all([
    referrerId
      ? sb.from("referrals").select("id", { count: "exact", head: true }).eq("referrer_id", referrerId).in("status", ["signed_up", "verified"])
      : Promise.resolve({ count: 0 }),
    referrerId
      ? sb.from("referrals").select("id", { count: "exact", head: true }).eq("referrer_id", referrerId).gte("created_at", since)
      : Promise.resolve({ count: 0 }),
    ipHash
      ? sb.from("referrals").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since)
      : Promise.resolve({ count: 0 }),
    emailHash
      ? sb.from("profiles").select("id", { count: "exact", head: true }).eq("email_normalized_hash", emailHash).neq("id", input.userId)
      : Promise.resolve({ count: 0 }),
  ]);

  const d = decideAttach({
    referrerId,
    refereeId: input.userId,
    refereeCreatedAt: input.profile?.created_at ?? null,
    refereeEmail: input.email,
    refereeAlreadyReferred: !!input.profile?.referred_by,
    emailSeen: (seen.count ?? 0) > 0,
    referrerPending: pending.count ?? 0,
    recentSameCode24h: sameCode.count ?? 0,
    recentSameIp24h: sameIp.count ?? 0,
    now,
  });
  if (!d.record || !referrerId) return { consumed: true, reason: d.reason, row: null };

  const ins = await sb
    .from("referrals")
    .insert({ referrer_id: referrerId, referee_id: input.userId, status: d.status, risk_flags: d.riskFlags, ip_hash: ipHash })
    .select("id, status, referrer_id, created_at")
    .single();
  if (ins.error) {
    if (ins.error.code === "23505") return { consumed: true, reason: "already_referred", row: null };
    console.warn("[referral] insert failed:", ins.error.message);
    return { consumed: false, reason: d.reason, row: null };
  }
  return { consumed: true, reason: d.reason, row: d.status === "signed_up" ? ins.data : null };
}

/* ── Referrer page (GET /api/referral) ───────────────────────────────────── */

export async function getOrCreateReferralCode(sb: Sb, userId: string): Promise<string | null> {
  const cur = await sb.from("profiles").select("referral_code").eq("id", userId).maybeSingle();
  if (cur.error) return null;
  const existing = (cur.data as { referral_code?: string | null } | null)?.referral_code;
  if (existing) return existing;
  for (let i = 0; i < 5; i++) {
    const code = generateReferralCode();
    const upd = await sb
      .from("profiles")
      .update({ referral_code: code })
      .eq("id", userId)
      .is("referral_code", null)
      .select("referral_code")
      .maybeSingle();
    if (!upd.error) {
      if (upd.data?.referral_code) return upd.data.referral_code as string;
      const again = await sb.from("profiles").select("referral_code").eq("id", userId).maybeSingle();
      return (again.data as { referral_code?: string | null } | null)?.referral_code ?? null;
    }
    if (upd.error.code !== "23505") return null;
  }
  return null;
}

export async function getReferralStats(sb: Sb, userId: string, now: Date = new Date()): Promise<ReferralStats | null> {
  const [rows, ledger] = await Promise.all([
    sb.from("referrals").select("status").eq("referrer_id", userId),
    sb.from("reward_ledger").select("months, granted_at").eq("user_id", userId),
  ]);
  if (rows.error || ledger.error) return null;
  return summarizeReferrals(rows.data ?? [], ledger.data ?? [], now);
}

/* ── Stripe webhook hooks ────────────────────────────────────────────────── */

async function profileIdByCustomer(sb: Sb, customerId: string | null | undefined): Promise<string | null> {
  if (!customerId) return null;
  const { data, error } = await sb.from("profiles").select("id").eq("stripe_customer_id", customerId).maybeSingle();
  return error ? null : ((data as { id: string } | null)?.id ?? null);
}

/** invoice.paid with billing_reason subscription_create and amount > 0 → the friend's first paid invoice. */
export async function markReferralPaid(sb: Sb, customerId: string | null | undefined, invoiceId: string): Promise<boolean> {
  if (!isReferralEnabled()) return false;
  const uid = await profileIdByCustomer(sb, customerId);
  if (!uid) return false;
  const { data, error } = await sb
    .from("referrals")
    .update({ status: "paid", paid_at: new Date().toISOString(), paid_invoice_id: invoiceId })
    .eq("referee_id", uid)
    .is("paid_at", null)
    .neq("status", "rejected")
    .select("id");
  if (error && !isMissingSchema(error)) console.warn("[referral] mark paid failed:", error.message);
  return !error && (data ?? []).length > 0;
}

/** charge.refunded for the friend before the paid reward → no paid reward (flag `refunded`). */
export async function markReferralRefunded(sb: Sb, customerId: string | null | undefined): Promise<boolean> {
  if (!isReferralEnabled()) return false;
  const uid = await profileIdByCustomer(sb, customerId);
  if (!uid) return false;
  const { data, error } = await sb
    .from("referrals")
    .select("id, risk_flags, reward_paid_granted_at, paid_at")
    .eq("referee_id", uid)
    .maybeSingle();
  if (error || !data || !data.paid_at || data.reward_paid_granted_at) return false;
  const flags = { ...((data.risk_flags as Record<string, unknown>) ?? {}), refunded: true };
  const upd = await sb.from("referrals").update({ risk_flags: flags }).eq("id", data.id);
  return !upd.error;
}

/* ── Daily cron ──────────────────────────────────────────────────────────── */

/** Minimal Stripe surface used here (injected so tests / dry runs need no Stripe). */
export interface StripeLike {
  customers: {
    createBalanceTransaction(
      customer: string,
      params: { amount: number; currency: string; description?: string; metadata?: Record<string, string> },
      options?: { idempotencyKey?: string },
    ): Promise<{ id: string }>;
  };
  paymentMethods: {
    list(params: { customer: string; type: "card"; limit?: number }): Promise<{ data: { card?: { fingerprint?: string | null } | null }[] }>;
  };
}

export interface ReferralCronReport {
  scanned: number;
  activated: number;
  granted: { activation: number; paidBonus: number; paidCredit: number };
  skipped: Record<string, number>;
  waiting: number;
  errors: number;
  rewardsEnabled: boolean;
}

function referrerStateOf(p: ProfileRow | null): ReferrerState {
  const paying = !!p && (hasLiveSubscription(p) || isCompAccount(p));
  return { kind: paying ? "paying" : "free", stripeCustomerId: p?.stripe_customer_id ?? null };
}

function promoEnd(p: ProfileRow | null, now: Date): string | null {
  if (!p?.beta_invited_at || (p.tier ?? "free") !== "free") return null;
  const end = new Date(p.beta_invited_at);
  end.setMonth(end.getMonth() + 3);
  return end.getTime() > now.getTime() ? end.toISOString() : null;
}

async function sameCard(stripe: StripeLike | null, a: string | null | undefined, b: string | null | undefined): Promise<boolean> {
  if (!stripe || !a || !b) return false;
  try {
    const [x, y] = await Promise.all([
      stripe.paymentMethods.list({ customer: a, type: "card", limit: 10 }),
      stripe.paymentMethods.list({ customer: b, type: "card", limit: 10 }),
    ]);
    const fx = new Set(x.data.map((m) => m.card?.fingerprint).filter(Boolean));
    return y.data.some((m) => m.card?.fingerprint && fx.has(m.card.fingerprint));
  } catch {
    return false;
  }
}

async function addFlag(sb: Sb, r: ReferralRow, key: string) {
  const flags = { ...((r.risk_flags as Record<string, unknown>) ?? {}), [key]: true };
  await sb.from("referrals").update({ risk_flags: flags }).eq("id", r.id);
}

export async function processReferrals(
  sb: Sb,
  opts: { now?: Date; stripe: StripeLike | null; stripeTestKey: boolean; dryRun: boolean },
): Promise<ReferralCronReport | { skipped: string }> {
  if (!isReferralEnabled()) return { skipped: "REFERRAL_ENABLED off" };
  const now = opts.now ?? new Date();
  const rewardsEnabled = isReferralRewardsEnabled() && !opts.dryRun;
  const report: ReferralCronReport = {
    scanned: 0, activated: 0, granted: { activation: 0, paidBonus: 0, paidCredit: 0 }, skipped: {}, waiting: 0, errors: 0, rewardsEnabled,
  };

  const { data, error } = await sb
    .from("referrals")
    .select("*")
    .in("status", ["verified", "activated", "paid"])
    .order("created_at", { ascending: true })
    .limit(500);
  if (error) return { skipped: isMissingSchema(error) ? "migration 017 not applied" : error.message };
  const rows = (data ?? []) as ReferralRow[];
  report.scanned = rows.length;
  const premiumPrice = getTierConfig("premium").priceMonthly;

  for (const r of rows) {
    try {
      // 1. activation detection (friend saved a project with ≥1 module within 30 days)
      if (r.status === "verified" && !r.activated_at && activationWindowOpen(r, now)) {
        const pr = await sb.from("projects").select("data").eq("user_id", r.referee_id).is("deleted_at", null).limit(20);
        if (!pr.error && (pr.data ?? []).some((p: { data: unknown }) => projectHasModule(p.data))) {
          if (!opts.dryRun) {
            await sb.from("referrals").update({ status: "activated", activated_at: now.toISOString() }).eq("id", r.id).eq("status", "verified");
          }
          r.status = "activated";
          r.activated_at = now.toISOString();
          report.activated++;
        }
      }
      if (!rewardsEnabled) continue;

      const refP = await sb.from("profiles").select("*").eq("id", r.referrer_id).maybeSingle();
      const referrer = (refP.data as ProfileRow | null) ?? null;
      const state = referrerStateOf(referrer);

      // 2. activation reward
      const a = decideActivationReward(r, state, now);
      if (a.action === "grant") {
        const g = await sb.rpc("grant_referral_reward", {
          p_referral: r.id, p_user: r.referrer_id, p_kind: "activation", p_cap: REFERRAL.MAX_MONTHS_PER_YEAR,
          p_extend_bonus: true, p_floor: promoEnd(referrer, now),
        });
        const st = (g.data as { status?: string } | null)?.status ?? "error";
        if (st === "granted") report.granted.activation++;
        else report.skipped[`activation_${st}`] = (report.skipped[`activation_${st}`] ?? 0) + 1;
        if (st === "cap") await addFlag(sb, r, "activation_skipped");
      } else if (a.action === "skip" && a.flag === "activation_skipped") {
        await addFlag(sb, r, "activation_skipped");
        report.skipped.activation_not_free = (report.skipped.activation_not_free ?? 0) + 1;
      } else if (a.action === "wait") {
        report.waiting++;
      }

      // 3. paid reward
      if (r.paid_at && !r.reward_paid_granted_at) {
        const refereeP = await sb.from("profiles").select("stripe_customer_id").eq("id", r.referee_id).maybeSingle();
        const same = await sameCard(opts.stripe, referrer?.stripe_customer_id, refereeP.data?.stripe_customer_id);
        const p = decidePaidReward(r, state, { sameCard: same, stripeTestKey: opts.stripeTestKey }, now);
        if (p.action === "grant") {
          const g = await sb.rpc("grant_referral_reward", {
            p_referral: r.id, p_user: r.referrer_id, p_kind: "paid", p_cap: REFERRAL.MAX_MONTHS_PER_YEAR,
            p_extend_bonus: p.form === "bonus", p_floor: promoEnd(referrer, now),
          });
          const res = (g.data as { status?: string; ledger_id?: string } | null) ?? {};
          if (res.status === "granted" && p.form === "bonus") report.granted.paidBonus++;
          else if (res.status === "granted" && p.form === "credit" && res.ledger_id && opts.stripe && state.stripeCustomerId) {
            try {
              const txn = await opts.stripe.customers.createBalanceTransaction(
                state.stripeCustomerId,
                {
                  amount: premiumMonthCreditCents(premiumPrice),
                  currency: "eur",
                  description: "ModulCA referral reward: 1 Premium month credit",
                  metadata: { referralId: r.id, kind: "paid" },
                },
                { idempotencyKey: `modulca-referral-paid-${r.id}` },
              );
              await sb.from("reward_ledger").update({ stripe_balance_txn: txn.id }).eq("id", res.ledger_id);
              report.granted.paidCredit++;
            } catch (e) {
              // roll back so tomorrow's run retries (idempotency key prevents a double credit)
              await sb.from("reward_ledger").delete().eq("id", res.ledger_id);
              await sb.from("referrals").update({ reward_paid_granted_at: null }).eq("id", r.id);
              report.errors++;
              console.warn("[referral] Stripe credit failed:", (e as Error).message);
            }
          } else {
            report.skipped[`paid_${res.status ?? "error"}`] = (report.skipped[`paid_${res.status ?? "error"}`] ?? 0) + 1;
            if (res.status === "cap") await addFlag(sb, r, "paid_skipped");
          }
        } else if (p.action === "skip" && p.flag === "paid_skipped") {
          await addFlag(sb, r, "paid_skipped");
          report.skipped.paid_refund_or_same_card = (report.skipped.paid_refund_or_same_card ?? 0) + 1;
        } else if (p.action === "wait") {
          report.waiting++;
        }
      }
    } catch (e) {
      report.errors++;
      console.warn("[referral] row failed:", (e as Error).message);
    }
  }
  return report;
}

