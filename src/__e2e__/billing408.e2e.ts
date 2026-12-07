/**
 * 4.08 end-to-end test (opt-in, NOT in npm run test:run). Run: npx vitest run --config src/__e2e__/e2e.config.ts. Real Supabase (prod project, 2 test users deleted in afterAll)
 * + Stripe TEST mode. Flags are ON only inside this process (e2e.config.ts). No email is sent.
 */
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { NextRequest } from "next/server";
import Stripe from "stripe";

const h = vi.hoisted(() => ({ actor: null as null | { id: string; email: string; emailConfirmedAt: string } }));
vi.mock("@/shared/lib/api-auth", () => ({
  getAuthenticatedUser: vi.fn(async () => h.actor),
  getAuthenticatedUserId: vi.fn(async () => h.actor?.id ?? null),
}));

import { getSupabaseServer } from "@/shared/lib/supabase-server";
import { processReferrals, type StripeLike } from "@/features/referral/server";
import { isProjectLocked } from "@/features/plan-limits/server";

const DAY = 86_400_000;
const TAG = `e2e408-${Date.now().toString(36)}`;
const R_EMAIL = `${TAG}-ref@example.com`;
const F_EMAIL = `${TAG}-friend@example.com`;
const log = (...a: unknown[]) => console.log("[E2E]", ...a);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let sb: any;
let stripe: Stripe;
let priceId = "";
const S = {
  R: "", F: "", code: "", refId: "",
  rCus: "", rSub: "", fCus: "", fSub: "", fInvoice: "",
  p: [] as string[],
};

const ago = (d: number) => new Date(Date.now() - d * DAY).toISOString();
const as = (id: string, email: string) => { h.actor = { id, email, emailConfirmedAt: new Date().toISOString() }; };

async function prof(id: string) {
  const { data, error } = await sb.from("profiles").select("*").eq("id", id).single();
  if (error) throw error;
  return data;
}
async function referral() {
  const { data, error } = await sb.from("referrals").select("*").eq("id", S.refId).single();
  if (error) throw error;
  return data;
}
async function webhook(type: string, object: unknown): Promise<number> {
  const { POST } = await import("@/app/api/stripe/webhook/route");
  const payload = JSON.stringify({
    id: `evt_${TAG}_${Math.random().toString(36).slice(2)}`, object: "event", type, data: { object },
    api_version: "2026-08-26.dahlia", created: Math.floor(Date.now() / 1000), livemode: false,
  });
  const header = stripe.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET! });
  const res = await POST(new NextRequest("http://localhost/api/stripe/webhook", { method: "POST", body: payload, headers: { "stripe-signature": header } }));
  return res.status;
}
async function cronRun() {
  return processReferrals(sb, { stripe: stripe as unknown as StripeLike, stripeTestKey: true, dryRun: false });
}

beforeAll(async () => {
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  if (!key.startsWith("sk_test_") && !key.startsWith("rk_test_")) throw new Error("ABORT: Stripe key is not a TEST key");
  sb = getSupabaseServer();
  if (!sb) throw new Error("ABORT: Supabase server client not configured");
  stripe = new Stripe(key, { apiVersion: "2026-08-26.dahlia" });

  // Safety: the cron function scans ALL referrals; prod must have none before we start.
  const { count } = await sb.from("referrals").select("id", { count: "exact", head: true });
  if ((count ?? 0) > 0) throw new Error(`ABORT: prod already has ${count} referrals rows`);

  priceId = process.env.NEXT_PUBLIC_STRIPE_PRICE_PREMIUM_MONTHLY ?? "";
  const price = await stripe.prices.retrieve(priceId);
  log("premium price test-mode:", !price.livemode, price.currency, price.unit_amount);

  for (const [k, email] of [["R", R_EMAIL], ["F", F_EMAIL]] as const) {
    const { data, error } = await sb.auth.admin.createUser({ email, email_confirm: true, password: `x${crypto.randomUUID()}A1!` });
    if (error) throw error;
    S[k] = data.user.id;
  }
  // handle_new_user creates the profile; wait for it
  for (const id of [S.R, S.F]) {
    let p = null;
    for (let i = 0; i < 10 && !p; i++) { p = (await sb.from("profiles").select("id").eq("id", id).maybeSingle()).data; if (!p) await new Promise((r) => setTimeout(r, 300)); }
    if (!p) await sb.from("profiles").insert({ id, email: id === S.R ? R_EMAIL : F_EMAIL });
  }
  log("test users created:", S.R.slice(0, 8), S.F.slice(0, 8));
});

afterAll(async () => {
  for (const sub of [S.rSub, S.fSub]) if (sub) await stripe.subscriptions.cancel(sub).catch(() => {});
  for (const cus of [S.rCus, S.fCus]) if (cus) await stripe.customers.del(cus).catch(() => {});
  for (const id of [S.R, S.F]) if (id) {
    await sb.from("projects").delete().eq("user_id", id);
    await sb.from("reward_ledger").delete().eq("user_id", id);
    await sb.from("referrals").delete().or(`referrer_id.eq.${id},referee_id.eq.${id}`);
    const { error } = await sb.auth.admin.deleteUser(id);
    if (error) log("deleteUser error:", error.message);
  }
  const left = await Promise.all([
    sb.from("profiles").select("id", { count: "exact", head: true }).in("id", [S.R, S.F]),
    sb.from("projects").select("id", { count: "exact", head: true }).in("user_id", [S.R, S.F]),
    sb.from("referrals").select("id", { count: "exact", head: true }),
    sb.from("reward_ledger").select("id", { count: "exact", head: true }),
    sb.from("projects").select("id", { count: "exact", head: true }).not("locked_at", "is", null),
  ]);
  log("CLEANUP leftovers profiles/projects/referrals/ledger/locked:", left.map((x) => x.count).join("/"));
});

describe("4.08 referral + downgrade end to end", () => {
  it("1. referrer gets a code + link", async () => {
    as(S.R, R_EMAIL);
    const { GET } = await import("@/app/api/referral/route");
    const body = await (await GET(new NextRequest("http://localhost/api/referral"))).json();
    expect(body.enabled).toBe(true);
    expect(body.code).toMatch(/^[A-Z0-9]{8}$/);
    expect(body.link).toContain(`/register?ref=${body.code}`);
    S.code = body.code;
    log("1 code ok, stats", JSON.stringify(body.stats));
  });

  it("2. self-referral is refused", async () => {
    as(S.R, R_EMAIL);
    const { POST } = await import("@/app/api/beta/claim/route");
    const body = await (await POST(new NextRequest("http://localhost/api/beta/claim", { method: "POST", body: JSON.stringify({ ref: S.code }) }))).json();
    expect(body.referral.reason).toBe("self");
    log("2 self →", body.referral.reason);
  });

  it("3. friend signs up with the link → 30 days Premium, no card", async () => {
    as(S.F, F_EMAIL);
    const { POST } = await import("@/app/api/beta/claim/route");
    const res = await POST(new NextRequest("http://localhost/api/beta/claim", {
      method: "POST", body: JSON.stringify({ ref: S.code }), headers: { "x-forwarded-for": "203.0.113.7" },
    }));
    const body = await res.json();
    expect(body.referral).toMatchObject({ reason: "accepted", consumed: true, friendGrant: "trial" });
    expect(body.effectiveTier).toBe("premium");
    expect(body.bonusPremiumActive).toBe(true);
    const p = await prof(S.F);
    expect(p.referred_by).toBe(S.R);
    const days = (new Date(p.bonus_premium_until).getTime() - Date.now()) / DAY;
    expect(days).toBeGreaterThan(29.9);
    const { data } = await sb.from("referrals").select("*").eq("referee_id", S.F).single();
    expect(data.status).toBe("verified");
    expect(data.ip_hash).toBeTruthy();
    S.refId = data.id;
    log("3 friend trial days:", days.toFixed(1), "referral:", data.status);
  });

  it("4. activation (≥1 module) → +1 month for the free referrer after the 7-day hold", async () => {
    const ins = await sb.from("projects").insert({ user_id: S.F, name: `${TAG} friend`, data: { modules: [{ type: "living" }] } });
    expect(ins.error).toBeNull();
    let rep = await cronRun();
    expect((rep as { activated: number }).activated).toBe(1);
    expect((await referral()).status).toBe("activated");
    rep = await cronRun();
    expect((await referral()).reward_activation_granted_at).toBeNull(); // still in the hold
    await sb.from("referrals").update({ activated_at: ago(8) }).eq("id", S.refId);
    rep = await cronRun();
    const r = await referral();
    expect(r.reward_activation_granted_at).toBeTruthy();
    const pr = await prof(S.R);
    const days = (new Date(pr.bonus_premium_until).getTime() - Date.now()) / DAY;
    expect(days).toBeGreaterThan(27);
    const { data: led } = await sb.from("reward_ledger").select("*").eq("user_id", S.R);
    expect(led).toHaveLength(1);
    expect(led[0]).toMatchObject({ kind: "activation", form: "bonus", months: 1 });
    log("4 activation granted, referrer bonus days:", days.toFixed(1), "report:", JSON.stringify(rep));
  });

  it("5. friend pays first invoice → after 14 days the PAYING referrer gets a Stripe credit", async () => {
    // referrer becomes a paying Premium customer (visa), friend pays with a different card (mastercard)
    const rc = await stripe.customers.create({ email: R_EMAIL, payment_method: "pm_card_visa", invoice_settings: { default_payment_method: "pm_card_visa" }, metadata: { e2e: TAG } });
    const rs = await stripe.subscriptions.create({ customer: rc.id, items: [{ price: priceId }], metadata: { userId: S.R, e2e: TAG } });
    S.rCus = rc.id; S.rSub = rs.id;
    await sb.from("profiles").update({ tier: "premium", stripe_customer_id: rc.id, stripe_subscription_id: rs.id, subscription_status: "active" }).eq("id", S.R);

    const fc = await stripe.customers.create({ email: F_EMAIL, payment_method: "pm_card_mastercard", invoice_settings: { default_payment_method: "pm_card_mastercard" }, metadata: { e2e: TAG } });
    const fs = await stripe.subscriptions.create({ customer: fc.id, items: [{ price: priceId }], metadata: { userId: S.F, e2e: TAG } });
    S.fCus = fc.id; S.fSub = fs.id;
    await sb.from("profiles").update({ tier: "premium", stripe_customer_id: fc.id, stripe_subscription_id: fs.id, subscription_status: "active" }).eq("id", S.F);
    const inv = await stripe.invoices.retrieve(fs.latest_invoice as string);
    S.fInvoice = inv.id!;
    expect(inv.billing_reason).toBe("subscription_create");
    expect(inv.amount_paid).toBeGreaterThan(0);

    expect(await webhook("invoice.paid", inv)).toBe(200);
    let r = await referral();
    expect(r.status).toBe("paid");
    expect(r.paid_invoice_id).toBe(inv.id);

    await cronRun();
    expect((await referral()).reward_paid_granted_at).toBeNull(); // hold
    await sb.from("referrals").update({ paid_at: ago(15) }).eq("id", S.refId);
    const rep = await cronRun();
    r = await referral();
    expect(r.reward_paid_granted_at).toBeTruthy();
    const { data: led } = await sb.from("reward_ledger").select("*").eq("user_id", S.R).eq("kind", "paid").single();
    expect(led.form).toBe("credit");
    expect(led.stripe_balance_txn).toMatch(/^cbtxn_/);
    const cus = (await stripe.customers.retrieve(S.rCus)) as Stripe.Customer;
    expect(cus.balance).toBe(-1999);
    log("5 paid reward credit:", led.stripe_balance_txn.slice(0, 10), "balance:", cus.balance, cus.currency, "report:", JSON.stringify(rep));
  });

  it("6. referrer page shows counts only", async () => {
    as(S.R, R_EMAIL);
    const { GET } = await import("@/app/api/referral/route");
    const body = await (await GET(new NextRequest("http://localhost/api/referral"))).json();
    expect(body.stats).toMatchObject({ paid: 1, monthsThisYear: 2, monthsCap: 6 });
    expect(JSON.stringify(body)).not.toContain(F_EMAIL);
    log("6 stats", JSON.stringify(body.stats));
  });

  it("7. a refund during the hold cancels the paid reward", async () => {
    // reset the paid part, replay the first invoice, then refund it for real in Stripe
    await sb.from("reward_ledger").delete().eq("user_id", S.R).eq("kind", "paid");
    await sb.from("referrals").update({ status: "activated", paid_at: null, paid_invoice_id: null, reward_paid_granted_at: null }).eq("id", S.refId);
    const inv = await stripe.invoices.retrieve(S.fInvoice);
    expect(await webhook("invoice.paid", inv)).toBe(200);
    const pays = await stripe.invoicePayments.list({ invoice: S.fInvoice });
    const piId = pays.data[0]?.payment?.payment_intent as string;
    expect(piId).toBeTruthy();
    await stripe.refunds.create({ payment_intent: piId });
    const pi = await stripe.paymentIntents.retrieve(piId);
    const charge = await stripe.charges.retrieve(pi.latest_charge as string);
    expect(charge.refunded).toBe(true);
    expect(await webhook("charge.refunded", charge)).toBe(200);
    let r = await referral();
    expect(r.risk_flags.refunded).toBe(true);
    await sb.from("referrals").update({ paid_at: ago(15) }).eq("id", S.refId);
    await cronRun();
    r = await referral();
    expect(r.reward_paid_granted_at).toBeNull();
    expect(r.risk_flags.paid_skipped).toBe(true);
    const { count } = await sb.from("reward_ledger").select("id", { count: "exact", head: true }).eq("user_id", S.R).eq("kind", "paid");
    expect(count).toBe(0);
    log("7 refund → no paid reward, flags", JSON.stringify(r.risk_flags));
  });

  it("8. payment failure: 14-day grace, then Explorer + locks; choose/swap cooldown; paying again unlocks", async () => {
    await sb.from("profiles").update({ bonus_premium_until: null }).eq("id", S.R); // the earned month would keep Premium
    for (const [i, d] of [[1, 3], [2, 2], [3, 1]] as const) {
      const { data, error } = await sb.from("projects").insert({ user_id: S.R, name: `${TAG} P${i}`, data: { modules: [] }, updated_at: ago(d) }).select("id").single();
      expect(error).toBeNull();
      S.p.push(data.id);
    }
    const sub = await stripe.subscriptions.retrieve(S.rSub);
    expect(await webhook("invoice.payment_failed", { id: `in_${TAG}`, object: "invoice", customer: S.rCus, customer_email: null })).toBe(200);
    expect((await prof(S.R)).payment_failed_at).toBeTruthy();
    expect(await webhook("customer.subscription.updated", { ...sub, status: "past_due" })).toBe(200);
    let p = await prof(S.R);
    expect(p.tier).toBe("premium"); // grace
    expect(p.subscription_status).toBe("past_due");

    await sb.from("profiles").update({ payment_failed_at: ago(15) }).eq("id", S.R);
    expect(await webhook("customer.subscription.updated", { ...sub, status: "past_due" })).toBe(200);
    p = await prof(S.R);
    expect(p.tier).toBe("free");
    expect(p.plan_max_projects).toBe(2);
    expect(await isProjectLocked(sb, S.R, S.p[0])).toBe(true); // oldest locked
    expect(await isProjectLocked(sb, S.R, S.p[2])).toBe(false);

    as(S.R, R_EMAIL);
    const { GET } = await import("@/app/api/plan/projects/route");
    let list = await (await GET(new NextRequest("http://localhost/api/plan/projects"))).json();
    expect(list).toMatchObject({ enforced: true, maxProjects: 2, activeCount: 2, lockedCount: 1, canCreate: false });

    const { POST: CHOOSE } = await import("@/app/api/plan/active/route");
    const choose = (ids: string[]) => CHOOSE(new NextRequest("http://localhost/api/plan/active", { method: "POST", body: JSON.stringify({ activeIds: ids }) }));
    const ok = await choose([S.p[0], S.p[2]]);
    expect(ok.status).toBe(200);
    expect(await isProjectLocked(sb, S.R, S.p[0])).toBe(false);
    expect(await isProjectLocked(sb, S.R, S.p[1])).toBe(true);
    const again = await choose([S.p[1], S.p[2]]);
    expect(again.status).toBe(429);
    const againBody = await again.json();
    expect(againBody.code).toBe("cooldown");

    const { POST: CLAIM } = await import("@/app/api/beta/claim/route");
    const claim = await (await CLAIM(new NextRequest("http://localhost/api/beta/claim", { method: "POST", body: "{}" }))).json();
    expect(claim.lockedProjectCount).toBe(1);
    expect(claim.effectiveTier).toBe("free");

    // paying again → everything unlocked
    expect(await webhook("customer.subscription.updated", { ...sub, status: "active" })).toBe(200);
    p = await prof(S.R);
    expect(p.tier).toBe("premium");
    expect(p.payment_failed_at).toBeNull();
    list = await (await GET(new NextRequest("http://localhost/api/plan/projects"))).json();
    expect(list.lockedCount).toBe(0);
    log("8 grace→free→locks ok, swap 429 next:", againBody.nextSwapAt, "→ active again, locked:", list.lockedCount);
  });

  it("9. daily cron (dry run) answers with an inactivity report", async () => {
    const { GET } = await import("@/app/api/cron/billing-daily/route");
    const res = await GET(new NextRequest("http://localhost/api/cron/billing-daily?dry=1", { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.inactivity.mode).toBe("dry-run");
    log("9 cron dry", JSON.stringify({ grace: body.grace, inactivityCounts: body.inactivity.counts }));
  });
});
