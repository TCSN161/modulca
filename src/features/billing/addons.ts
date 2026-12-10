/**
 * 4.08 — add-on catalogue for billing: ids, kind, scope, tier rules and the
 * Stripe mapping. **No prices** (repo is public; amounts are private). The
 * structure and its reasons: `docs/research/2026-12-10-addon-price-structure.md`.
 *
 * Pure data + pure helpers: nothing here talks to Stripe or Supabase, and no
 * route uses it yet. P2's live price logic stays in
 * `src/features/permit-package/sales/` (5.24); this file only describes it.
 */
import type { AccountTier } from "@/features/auth/types";
import { TIER_RANK } from "@/app/api/stripe/billing";

/** What is sold. */
export type AddonKind =
  | "doc-package" // permit / documentation package P0–P5
  | "service" // done by a person (partner signature)
  | "credits" // consumable pack (AI renders, video)
  | "unlock" // one feature for one project without a subscription
  | "build-option" // E1 construction option: cost estimate only, not sold by ModulCA
  | "subscription-item"; // recurring extra on the subscription (none yet)

/** How it is charged. */
export type AddonBilling = "none" | "one-off" | "recurring" | "quote";

/** What it belongs to once bought. */
export type AddonScope = "project" | "account";

/** Stripe flow used to charge it (null = not charged through Stripe). */
export type StripeFlow = "checkout-payment" | "invoice" | "subscription-item" | null;

/** What a tier gets for this add-on. */
export type TierAccess = "included" | "discount" | "pay" | "quote" | "unavailable";

export type AddonStatus = "live-test" | "next" | "later";

/** After a downgrade / plan lock (refund and dispute are the same for all, see `onRefund`). */
export type AfterDowngrade = "keep" | "keep-read-only" | "n/a";

/** VAT treatment (doc §6). */
export type VatRule = "immovable-property" | "ess" | "none";

export interface AddonDef {
  id: string;
  kind: AddonKind;
  billing: AddonBilling;
  scope: AddonScope;
  status: AddonStatus;
  stripe: StripeFlow;
  /** Lowest tier for which it is included (null = never included). */
  includedFrom: AccountTier | null;
  /** Lowest tier with the package discount (needs a PAYING subscription, not promo). */
  discountFrom: AccountTier | null;
  /** Lowest tier that may buy it at all. */
  availableFrom: AccountTier;
  /** Variants that become separate Prices (group, pack size). */
  variants?: string[];
  /** Lower add-on whose paid amount is credited once toward this one. */
  upgradeCreditFrom?: string[];
  afterDowngrade: AfterDowngrade;
  /** Full refund: access revoked; credits: unused part removed. */
  onRefund: "revoke" | "remove-unused" | "n/a";
  vat: VatRule;
}

const PAID: AccountTier = "premium";

/** Shared defaults for a per-project package sold by Checkout. */
const pkg = (id: string, status: AddonStatus, extra: Partial<AddonDef> = {}): AddonDef => ({
  id,
  kind: "doc-package",
  billing: "one-off",
  scope: "project",
  status,
  stripe: "checkout-payment",
  includedFrom: null,
  discountFrom: PAID,
  availableFrom: "free",
  afterDowngrade: "keep-read-only",
  onRefund: "revoke",
  vat: "immovable-property",
  ...extra,
});

export const ADDONS: AddonDef[] = [
  // ─── Permit / documentation packages ───────────────────────────────
  pkg("pkg-p0", "live-test", {
    billing: "none",
    stripe: null,
    includedFrom: "guest_free",
    discountFrom: null,
    availableFrom: "guest_free",
    afterDowngrade: "keep",
    onRefund: "n/a",
    vat: "none",
  }),
  pkg("pkg-p1", "next"),
  pkg("pkg-p2", "live-test", { variants: ["A", "B", "C"], upgradeCreditFrom: ["pkg-p1"] }),
  pkg("pkg-p3", "next", { variants: ["A", "B", "C"], upgradeCreditFrom: ["pkg-p1", "pkg-p2"] }),
  {
    id: "svc-signature-p3",
    kind: "service",
    billing: "one-off",
    scope: "project",
    status: "later",
    stripe: "checkout-payment",
    includedFrom: null,
    discountFrom: null,
    availableFrom: "free",
    afterDowngrade: "keep",
    onRefund: "revoke",
    vat: "immovable-property",
  },
  pkg("pkg-p3-house", "later", { billing: "quote", stripe: "invoice", discountFrom: null }),
  pkg("pkg-p4-cu", "later", { upgradeCreditFrom: ["pkg-p2", "pkg-p3"] }),
  pkg("pkg-p4-pac", "later"),
  pkg("pkg-p5", "later", { billing: "quote", stripe: "invoice", discountFrom: null }),

  // ─── E1 construction options (5.19 ANNEX_ADDONS): not sold by ModulCA ──
  {
    id: "e1-build-options",
    kind: "build-option",
    billing: "none",
    scope: "project",
    status: "live-test",
    stripe: null,
    includedFrom: "guest_free",
    discountFrom: null,
    availableFrom: "guest_free",
    afterDowngrade: "keep",
    onRefund: "n/a",
    vat: "none",
  },

  // ─── Digital extras ────────────────────────────────────────────────
  {
    id: "credits-ai-render",
    kind: "credits",
    billing: "one-off",
    scope: "account",
    status: "next",
    stripe: "checkout-payment",
    includedFrom: "constructor", // unlimited quota already
    discountFrom: null,
    availableFrom: "free",
    variants: ["pack-s", "pack-m"],
    afterDowngrade: "keep",
    onRefund: "remove-unused",
    vat: "ess",
  },
  {
    id: "credits-ai-video",
    kind: "credits",
    billing: "one-off",
    scope: "account",
    status: "later",
    stripe: "checkout-payment",
    includedFrom: null,
    discountFrom: null,
    availableFrom: "premium",
    afterDowngrade: "keep",
    onRefund: "remove-unused",
    vat: "ess",
  },
  {
    id: "unlock-pdf-book",
    kind: "unlock",
    billing: "one-off",
    scope: "project",
    status: "next",
    stripe: "checkout-payment",
    includedFrom: "premium",
    discountFrom: null,
    availableFrom: "free",
    afterDowngrade: "keep-read-only",
    onRefund: "revoke",
    vat: "ess",
  },
  {
    id: "unlock-dwg-export",
    kind: "unlock",
    billing: "one-off",
    scope: "project",
    status: "later",
    stripe: "checkout-payment",
    includedFrom: "architect",
    discountFrom: null,
    availableFrom: "premium",
    afterDowngrade: "keep-read-only",
    onRefund: "revoke",
    vat: "ess",
  },
];

export function getAddon(id: string): AddonDef | undefined {
  return ADDONS.find((a) => a.id === id);
}

const atLeast = (tier: AccountTier, min: AccountTier | null) => min !== null && TIER_RANK[tier] >= TIER_RANK[min];

/**
 * What a tier gets. `payingSubscriber` = the tier comes from a paying (or comp)
 * subscription, not the beta promo / referral bonus: only then a discount
 * applies (same rule as `isPremiumSubscriber`, 5.24). Inclusion follows the
 * effective tier, promo included (it is a feature, not a price).
 */
export function tierAccess(a: AddonDef, tier: AccountTier, payingSubscriber: boolean): TierAccess {
  if (!atLeast(tier, a.availableFrom)) return "unavailable";
  if (atLeast(tier, a.includedFrom)) return "included";
  if (a.billing === "quote") return "quote";
  if (a.billing === "none") return "included";
  if (payingSubscriber && atLeast(tier, a.discountFrom)) return "discount";
  return "pay";
}

/** Stripe Price lookup key: `addon_<id>[_<variant>]_<currency>` (same code in TEST and live). */
export function lookupKey(id: string, currency = "eur", variant?: string): string {
  const a = getAddon(id);
  if (!a) throw new Error(`unknown add-on ${id}`);
  if (!a.stripe || a.billing === "none" || a.billing === "quote") throw new Error(`add-on ${id} has no Stripe Price`);
  if (variant !== undefined && !a.variants?.includes(variant)) throw new Error(`add-on ${id} has no variant ${variant}`);
  if (variant === undefined && a.variants?.length) throw new Error(`add-on ${id} needs a variant`);
  return ["addon", id, variant, currency.toLowerCase()].filter(Boolean).join("_");
}

/** Checkout metadata `kind`: packages keep the 5.24 value (`PACKAGE_KIND`), the rest is "addon". */
export const ADDON_METADATA_KIND = "addon";
const DOC_PACKAGE_KIND = "doc-package";

export interface AddonMetadataInput {
  addonId: string;
  orderId: string;
  userId?: string;
  projectId?: string;
  variant?: string;
  tierAtPurchase?: AccountTier;
  discount?: "premium" | "launch" | "upgrade-credit" | "none";
  upgradeFrom?: string;
}

/**
 * Metadata for the Checkout Session and its PaymentIntent. Enforces Stripe's
 * limits (≤ 50 keys, key ≤ 40 chars, value ≤ 500 chars, strings only) and the
 * scope (a project add-on needs a projectId).
 */
export function addonMetadata(m: AddonMetadataInput): Record<string, string> {
  const a = getAddon(m.addonId);
  if (!a) throw new Error(`unknown add-on ${m.addonId}`);
  if (a.scope === "project" && !m.projectId) throw new Error(`add-on ${a.id} is per project: projectId missing`);
  const out: Record<string, string> = {
    kind: a.kind === "doc-package" ? DOC_PACKAGE_KIND : ADDON_METADATA_KIND,
    addonId: a.id,
    orderId: m.orderId,
  };
  const optional: [string, string | undefined][] = [
    ["userId", m.userId],
    ["projectId", a.scope === "project" ? m.projectId : undefined],
    ["variant", m.variant],
    ["tierAtPurchase", m.tierAtPurchase],
    ["discount", m.discount],
    ["upgradeFrom", m.upgradeFrom],
  ];
  for (const [k, v] of optional) if (v) out[k] = v;
  for (const [k, v] of Object.entries(out)) {
    if (k.length > 40 || v.length > 500) throw new Error(`metadata ${k} over Stripe limits`);
  }
  return out;
}
