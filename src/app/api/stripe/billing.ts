/**
 * Billing guards shared by the Stripe routes (BUG-ST16, Chat 4, 2026-11-26).
 *
 * Pure functions, no Stripe / Supabase imports, so they are unit-tested in
 * billing.test.ts. Rules:
 *  - checkout only for a tier strictly ABOVE the caller's effective tier;
 *  - a caller who already has a live Stripe subscription changes plan in the
 *    portal (a second checkout would bill twice);
 *  - a webhook never lowers a comp account (paid tier, no subscription id).
 */

import { getBetaPromoDaysLeft, getEffectiveTier, getTierConfig, isBonusPremiumActive, type AccountTier } from "@/features/auth/types";

export const TIER_RANK: Record<AccountTier, number> = {
  guest_free: 0,
  free: 1,
  premium: 2,
  architect: 3,
  constructor: 4,
};

export type PaidTier = "premium" | "architect" | "constructor";

/** Stripe statuses where the subscription is still billing / usable. */
export const LIVE_SUB_STATUSES = new Set<string>(["active", "trialing", "past_due"]);

export function normalizeAccountTier(raw: unknown): AccountTier {
  return typeof raw === "string" && raw in TIER_RANK ? (raw as AccountTier) : "free";
}

/** Map a Stripe price id to its tier using the configured price env vars. */
export function tierForPriceId(
  priceId: string | undefined | null,
  env: Record<string, string | undefined> = process.env,
): PaidTier | null {
  if (!priceId) return null;
  const table: [PaidTier, string | undefined][] = [
    ["premium", env.NEXT_PUBLIC_STRIPE_PRICE_PREMIUM_MONTHLY],
    ["premium", env.NEXT_PUBLIC_STRIPE_PRICE_PREMIUM_YEARLY],
    ["architect", env.NEXT_PUBLIC_STRIPE_PRICE_ARCHITECT_MONTHLY],
    ["architect", env.NEXT_PUBLIC_STRIPE_PRICE_ARCHITECT_YEARLY],
    ["constructor", env.NEXT_PUBLIC_STRIPE_PRICE_CONSTRUCTOR_MONTHLY],
    ["constructor", env.NEXT_PUBLIC_STRIPE_PRICE_CONSTRUCTOR_YEARLY],
  ];
  for (const [tier, id] of table) if (id && id === priceId) return tier;
  return null;
}

export interface BillingProfile {
  tier: string | null;
  created_at: string | null;
  /** BUG-B2-02: beta promo anchor (migration 013). Absent/null = not invited, no promo. */
  beta_invited_at?: string | null;
  stripe_subscription_id: string | null;
  subscription_status: string | null;
  /** 017: referral trial / earned Premium months (lifts free → premium while in the future). */
  bonus_premium_until?: string | null;
  /** 017: first failed payment of the current dunning cycle (14-day grace). */
  payment_failed_at?: string | null;
}

/** The one place that picks the beta promo anchor from a profile row (BUG-B2-02). */
export function promoAnchorOf(p: { beta_invited_at?: string | null } | null | undefined): string | null {
  return p?.beta_invited_at ?? null;
}

/** Comp account = paid tier with no Stripe subscription (docs/MCA-DOC-PRICING-COMP-ACCOUNTS.md). */
export function isCompAccount(p: Pick<BillingProfile, "tier" | "stripe_subscription_id"> | null): boolean {
  if (!p) return false;
  return TIER_RANK[normalizeAccountTier(p.tier)] >= TIER_RANK.premium && !p.stripe_subscription_id;
}

export function hasLiveSubscription(p: BillingProfile | null): boolean {
  return !!p?.stripe_subscription_id && LIVE_SUB_STATUSES.has(p.subscription_status ?? "");
}

export type CheckoutDecision =
  | { ok: true; targetTier: PaidTier }
  | { ok: false; status: number; code: "unknown_price" | "not_an_upgrade" | "use_portal"; error: string };

/**
 * Decide whether the caller may open a checkout for `priceId`.
 * `profile` null = no row yet (treated as a new free account).
 */
export function decideCheckout(
  profile: BillingProfile | null,
  priceId: string,
  env: Record<string, string | undefined> = process.env,
): CheckoutDecision {
  const targetTier = tierForPriceId(priceId, env);
  if (!targetTier) {
    return { ok: false, status: 400, code: "unknown_price", error: "Unknown price" };
  }

  if (hasLiveSubscription(profile)) {
    return {
      ok: false,
      status: 409,
      code: "use_portal",
      error: "You already have a subscription — change plan in the billing portal",
    };
  }

  const stored = normalizeAccountTier(profile?.tier ?? "free");
  const effective = getEffectiveTier(stored, promoAnchorOf(profile));
  if (TIER_RANK[targetTier] <= TIER_RANK[effective]) {
    return {
      ok: false,
      status: 409,
      code: "not_an_upgrade",
      error: "Your current plan already includes this tier",
    };
  }
  return { ok: true, targetTier };
}

/**
 * Webhook `checkout.session.completed`: which tier to write.
 * A comp account is never lowered: if the purchased tier is below the comp
 * tier, keep the comp tier (returns `keepTier: true` so the caller can alert).
 */
export function resolveCheckoutTier(
  profile: Pick<BillingProfile, "tier" | "stripe_subscription_id"> | null,
  purchased: PaidTier | "free",
): { tier: AccountTier; keepTier: boolean } {
  const current = normalizeAccountTier(profile?.tier ?? "free");
  if (isCompAccount(profile) && TIER_RANK[purchased] < TIER_RANK[current]) {
    return { tier: current, keepTier: true };
  }
  return { tier: purchased, keepTier: false };
}

/**
 * BUG-DB-01: profiles.subscription_status has a CHECK that only allows
 * free / active / past_due / canceled / unpaid / trialing. Stripe also sends
 * incomplete, incomplete_expired and paused; writing those made the whole
 * update fail silently (tier unchanged). Map them onto allowed values.
 */
const DB_STATUSES = new Set(["free", "active", "past_due", "canceled", "unpaid", "trialing"]);
export function toDbSubscriptionStatus(status: string): string {
  if (DB_STATUSES.has(status)) return status;
  if (status === "incomplete") return "unpaid";
  return "canceled"; // incomplete_expired, paused, anything new
}

export interface BillingStatus {
  tier: AccountTier;
  effectiveTier: AccountTier;
  /** 017: referral Premium end (ISO) or null. */
  bonusPremiumUntil: string | null;
  bonusPremiumActive: boolean;
  /** 017: end of the 14-day payment-failure grace (ISO) while it runs, else null. */
  paymentGraceUntil: string | null;
  /** Project limit of the effective plan (-1 = unlimited). */
  maxProjects: number;
  betaPromoActive: boolean;
  betaPromoDaysLeft: number;
  /** Invite date (promo anchor), null = not invited. */
  betaInvitedAt: string | null;
  comp: boolean;
  hasSubscription: boolean;
  subscriptionStatus: string | null;
}

/** Server-computed billing status (beta promo from the DB `beta_invited_at`, not the browser). */
export function computeBillingStatus(profile: BillingProfile | null, now: Date = new Date()): BillingStatus {
  const tier = normalizeAccountTier(profile?.tier ?? "free");
  const anchor = promoAnchorOf(profile);
  const effectiveTier = effectiveTierOf(profile, now);
  const promo = tier === "free" && getEffectiveTier(tier, anchor) !== "free";
  const bonus = profile?.bonus_premium_until ?? null;
  const grace = paymentGraceUntil(profile, now);
  return {
    tier,
    effectiveTier,
    bonusPremiumUntil: bonus,
    bonusPremiumActive: isBonusPremiumActive(tier, bonus),
    paymentGraceUntil: grace ? grace.toISOString() : null,
    maxProjects: getTierConfig(effectiveTier).features.maxProjects,
    betaPromoActive: promo,
    betaPromoDaysLeft: promo ? getBetaPromoDaysLeft(tier, anchor) : 0,
    betaInvitedAt: anchor,
    comp: isCompAccount(profile),
    hasSubscription: hasLiveSubscription(profile),
    subscriptionStatus: profile?.subscription_status ?? null,
  };
}

/* ── 4.07: payment-failure grace + effective plan (spec 2026-12-03 §4, decision 6) ── */

/** Days a paying user keeps the paid plan after the first failed payment (Costin, decision 6). */
export const PAYMENT_GRACE_DAYS = 14;
const DAY_MS = 86_400_000;
const DUNNING_STATUSES = new Set(["past_due", "unpaid"]);

/** End of the grace window while the subscription is in dunning, else null. */
export function paymentGraceUntil(
  p: Pick<BillingProfile, "subscription_status" | "payment_failed_at"> | null | undefined,
  now: Date = new Date(),
): Date | null {
  if (!p || !DUNNING_STATUSES.has(p.subscription_status ?? "") || !p.payment_failed_at) return null;
  const end = new Date(new Date(p.payment_failed_at).getTime() + PAYMENT_GRACE_DAYS * DAY_MS);
  return end.getTime() > now.getTime() ? end : null;
}

/**
 * Effective plan on the server: stored tier, minus a paid tier whose grace ran out, plus beta promo / referral
 * Premium. A dunning subscription with no failure date yet keeps its tier (the webhook stamps the date).
 */
export function effectiveTierOf(profile: BillingProfile | null, now: Date = new Date()): AccountTier {
  let tier = normalizeAccountTier(profile?.tier ?? "free");
  if (
    profile &&
    TIER_RANK[tier] >= TIER_RANK.premium &&
    DUNNING_STATUSES.has(profile.subscription_status ?? "") &&
    profile.payment_failed_at &&
    !paymentGraceUntil(profile, now)
  ) {
    tier = "free";
  }
  return getEffectiveTier(tier, promoAnchorOf(profile), profile?.bonus_premium_until ?? null);
}

/** Project limit of the effective plan (-1 = unlimited). */
export function maxProjectsOf(profile: BillingProfile | null, now: Date = new Date()): number {
  return getTierConfig(effectiveTierOf(profile, now)).features.maxProjects;
}

/**
 * Webhook `customer.subscription.updated`: tier + grace stamp to write.
 *  - active / trialing → paid tier, grace cleared;
 *  - past_due / unpaid → paid tier kept for PAYMENT_GRACE_DAYS from the first failure, then free;
 *  - anything else (canceled, incomplete_expired, paused) → free, grace cleared.
 */
export function decideSubscriptionUpdate(
  status: string,
  priceTier: PaidTier | "free",
  paymentFailedAt: string | null | undefined,
  now: Date = new Date(),
): { tier: AccountTier; paymentFailedAt: string | null } {
  if (status === "active" || status === "trialing") return { tier: priceTier, paymentFailedAt: null };
  if (DUNNING_STATUSES.has(status)) {
    const failedAt = paymentFailedAt ?? now.toISOString();
    const inGrace = new Date(failedAt).getTime() + PAYMENT_GRACE_DAYS * DAY_MS > now.getTime();
    return { tier: inGrace ? priceTier : "free", paymentFailedAt: failedAt };
  }
  return { tier: "free", paymentFailedAt: null };
}
