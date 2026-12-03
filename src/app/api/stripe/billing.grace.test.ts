import { describe, it, expect } from "vitest";
import { decideSubscriptionUpdate, effectiveTierOf, paymentGraceUntil, maxProjectsOf, computeBillingStatus, type BillingProfile } from "./billing";

const NOW = new Date("2026-12-03T12:00:00Z");
const ago = (days: number) => new Date(NOW.getTime() - days * 86_400_000).toISOString();
const ahead = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

function prof(over: Partial<BillingProfile> = {}): BillingProfile {
  return { tier: "premium", created_at: ago(100), beta_invited_at: null, stripe_subscription_id: "sub_1", subscription_status: "active", ...over };
}

describe("decideSubscriptionUpdate (14-day grace)", () => {
  it("active clears the grace", () => {
    expect(decideSubscriptionUpdate("active", "premium", ago(3), NOW)).toEqual({ tier: "premium", paymentFailedAt: null });
  });
  it("first past_due stamps the failure and keeps the tier", () => {
    expect(decideSubscriptionUpdate("past_due", "premium", null, NOW)).toEqual({ tier: "premium", paymentFailedAt: NOW.toISOString() });
  });
  it("still in grace after 13 days, free after 14", () => {
    expect(decideSubscriptionUpdate("unpaid", "architect", ago(13), NOW).tier).toBe("architect");
    expect(decideSubscriptionUpdate("unpaid", "architect", ago(15), NOW).tier).toBe("free");
  });
  it("canceled → free", () => {
    expect(decideSubscriptionUpdate("canceled", "premium", ago(1), NOW)).toEqual({ tier: "free", paymentFailedAt: null });
  });
});

describe("effectiveTierOf", () => {
  it("paid tier kept in grace, dropped after", () => {
    expect(effectiveTierOf(prof({ subscription_status: "past_due", payment_failed_at: ago(5) }), NOW)).toBe("premium");
    expect(effectiveTierOf(prof({ subscription_status: "past_due", payment_failed_at: ago(20) }), NOW)).toBe("free");
    expect(paymentGraceUntil(prof({ subscription_status: "past_due", payment_failed_at: ago(5) }), NOW)?.toISOString()).toBe(new Date(NOW.getTime() + 9 * 86_400_000).toISOString());
  });
  it("referral bonus lifts free to premium (10 projects)", () => {
    const p = prof({ tier: "free", stripe_subscription_id: null, subscription_status: null, bonus_premium_until: ahead(10) });
    expect(effectiveTierOf(p)).toBe("premium");
    expect(maxProjectsOf(p)).toBe(10);
    expect(computeBillingStatus(p)).toMatchObject({ bonusPremiumActive: true, betaPromoActive: false, maxProjects: 10 });
  });
  it("expired bonus → Explorer limit 2", () => {
    const p = prof({ tier: "free", stripe_subscription_id: null, subscription_status: null, bonus_premium_until: ago(1) });
    expect(maxProjectsOf(p)).toBe(2);
  });
});
