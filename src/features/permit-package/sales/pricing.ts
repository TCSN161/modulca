/**
 * 5.24 — P2 price by annex group (pure; the numbers live in config.ts).
 *
 * Groups (Costin, 7–8 Dec 2026):
 *  A open / simple: foișor, terasă, pergolă, magazie;
 *  B closed / equipped: bucătărie de vară, saună, birou, atelier, garaj, sală de sport;
 *  C with installations: baie, spațiu tehnic.
 * A project with several modules takes the highest group among them.
 */
import {
  effectiveTierOf, hasLiveSubscription, isCompAccount, normalizeAccountTier, TIER_RANK, type BillingProfile,
} from "@/app/api/stripe/billing";
import { CURRENCY, LAUNCH_BUYERS, p2Prices, PREMIUM_DISCOUNT, type AnnexGroup } from "./config";

export type { AnnexGroup };

/** Module type → group. The workshop room type is "magazie" (A) with the garden-shed preset, "atelier" (B) otherwise. */
const GROUP_BY_TYPE: Record<string, AnnexGroup> = {
  gazebo: "A",
  terrace: "A",
  "terrace-pergola": "A",
  pergola: "A",
  storage: "A",
  shed: "A",
  "summer-kitchen": "B",
  sauna: "B",
  "garden-office": "B",
  office: "B",
  workshop: "B",
  garage: "B",
  gym: "B",
  bathroom: "C",
  technical: "C",
};
const RANK: Record<AnnexGroup, number> = { A: 0, B: 1, C: 2 };

export interface GroupModule {
  moduleType: string;
  layoutPreset?: string;
}

export function moduleGroup(m: GroupModule): AnnexGroup {
  if (m.moduleType === "workshop" && m.layoutPreset === "garden-shed") return "A";
  // Unknown / house room types: B (closed, equipped) — never the cheapest group by accident.
  return GROUP_BY_TYPE[m.moduleType] ?? "B";
}

/** Highest group among the modules (an empty project counts as A; checkout refuses it anyway). */
export function annexGroup(modules: GroupModule[]): AnnexGroup {
  return modules.reduce<AnnexGroup>((g, m) => {
    const mg = moduleGroup(m);
    return RANK[mg] > RANK[g] ? mg : g;
  }, "A");
}

/**
 * Premium SUBSCRIBER (pays or comp account) with a plan ≥ Premium that is
 * still effective. The free beta promo and referral bonus months do not count.
 */
export function isPremiumSubscriber(profile: BillingProfile | null, now: Date = new Date()): boolean {
  if (!profile) return false;
  const stored = normalizeAccountTier(profile.tier);
  if (TIER_RANK[stored] < TIER_RANK.premium) return false;
  if (!hasLiveSubscription(profile) && !isCompAccount(profile)) return false;
  return TIER_RANK[effectiveTierOf(profile, now)] >= TIER_RANK.premium;
}

export interface P2Quote {
  level: "P2";
  group: AnnexGroup;
  currency: string;
  /** Complet price of the group, cents. */
  fullCents: number;
  /** Launch price applied (fewer than LAUNCH_BUYERS paid P2 orders). */
  launch: boolean;
  /** Launch places left (0 when over). */
  launchLeft: number;
  premiumDiscount: boolean;
  /** What the buyer pays, cents. */
  amountCents: number;
}

export function quoteP2(
  o: { group: AnnexGroup; paidOrders: number; premium: boolean },
  env: Record<string, string | undefined> = process.env,
): P2Quote {
  const price = p2Prices(env)[o.group];
  const paid = Math.max(0, Math.floor(o.paidOrders));
  const launch = paid < LAUNCH_BUYERS;
  const base = (launch ? price.launch : price.full) * 100;
  const amountCents = o.premium ? Math.round(base * (1 - PREMIUM_DISCOUNT)) : base;
  return {
    level: "P2",
    group: o.group,
    currency: CURRENCY,
    fullCents: price.full * 100,
    launch,
    launchLeft: Math.max(0, LAUNCH_BUYERS - paid),
    premiumDiscount: o.premium,
    amountCents,
  };
}
