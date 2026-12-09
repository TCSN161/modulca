/**
 * 5.24 — SERVER config for package sales: the one place with the P2 prices
 * and the sales flags. Imported only by API routes and tests, never by a
 * client component (the browser gets a quote from /api/packages/quote).
 *
 * Prices approved by Costin on 7–8 Dec 2026: P2 = the "Complet" price of the
 * annex's group; launch price for the first LAUNCH_BUYERS paid P2 orders;
 * Premium subscribers −30 %. EUR, VAT handling = Stripe / accounting (not here).
 */
import { isStripeTestKey } from "@/features/referral/rules";

export type AnnexGroup = "A" | "B" | "C";

/** EUR per group: `full` = Complet price, `launch` = first LAUNCH_BUYERS buyers. */
export const P2_PRICES_EUR: Record<AnnexGroup, { full: number; launch: number }> = {
  A: { full: 149, launch: 99 },
  B: { full: 199, launch: 139 },
  C: { full: 249, launch: 169 },
};

/** Launch price while fewer than this many P2 orders are paid. */
export const LAUNCH_BUYERS = 20;

/** Premium subscribers' discount (0.30 = −30 %). */
export const PREMIUM_DISCOUNT = 0.3;

export const CURRENCY = "eur";

type Env = Record<string, string | undefined>;
const on = (v: string | undefined) => v === "1" || v === "true";

/** Package sales are OFF unless PACKAGE_SALES_ENABLED=1 (server env). UI hidden when off. */
export function isPackageSalesEnabled(env: Env = process.env): boolean {
  return on(env.PACKAGE_SALES_ENABLED);
}

/**
 * TEST keys only (sk_test_ / rk_test_). A live key is refused unless a later,
 * explicit decision sets PACKAGE_SALES_ALLOW_LIVE=1.
 */
export function isStripeKeyAllowed(key: string | undefined | null, env: Env = process.env): boolean {
  if (!key) return false;
  return isStripeTestKey(key) || on(env.PACKAGE_SALES_ALLOW_LIVE);
}
