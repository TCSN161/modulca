import { describe, expect, it } from "vitest";
import { fakeSb } from "./fakeSb.test-util";
import { ensureInvoice, ensureStorno, roDate } from "./issue";
import { createMockProvider } from "./mock";
import { NO_CNP } from "./buyer";
import { STALE_MS } from "./store";
import type { BillingInput, InvoiceRequest } from "./types";

const ON = { INVOICING_ENABLED: "1" };
const rate = async () => ({ rate: 4.9765, date: "2026-12-11" });
const NOW = new Date("2026-12-11T10:00:00Z");

const person: BillingInput = {
  buyerType: "person", name: "Ion Popescu", country: "RO", county: "IF", city: "Snagov", street: "Str. Lacului 3",
  waiveWithdrawal: true,
};
const company: BillingInput = {
  buyerType: "company", name: "Exemplu Construct SRL", country: "RO", county: "B", sector: "5", city: "",
  street: "Str. Lacul Plopului 10", cui: "RO35294600", regCom: "J40/14760/2015",
};

function setup(billing: BillingInput | null = person, orderOver: Record<string, unknown> = {}) {
  const sb = fakeSb(
    {
      package_orders: [{
        id: "o1", user_id: "u1", level: "P2", status: "paid", amount_cents: 9900, currency: "eur", livemode: false,
        stripe_session_id: "cs_test_1", stripe_payment_intent: "pi_1", ...orderOver,
      }],
      package_billing: billing ? [{ order_id: "o1", buyer: { ...billing, email: "ion@example.com" }, consent_at: NOW.toISOString() }] : [],
      package_invoices: [],
    },
    { package_invoices: ["idempotency_key"], package_billing: ["order_id"] },
  );
  const provider = createMockProvider();
  return { sb, provider, deps: { env: ON, provider, rate, now: NOW } };
}

describe("ensureInvoice", () => {
  it("does nothing while INVOICING_ENABLED is off (flag off = no change)", async () => {
    const { sb, provider } = setup();
    const r = await ensureInvoice(sb, "o1", { env: {}, provider, rate, now: NOW });
    expect(r.result).toBe("disabled");
    expect(sb.tables.package_invoices).toHaveLength(0);
    expect(provider.calls).toHaveLength(0);
  });

  it("issues one EUR invoice with the BNR rate, the RON total and the art. 310 note", async () => {
    const { sb, provider, deps } = setup();
    const r = await ensureInvoice(sb, "o1", deps);
    expect(r.result).toBe("issued");
    const row = sb.tables.package_invoices[0];
    expect(row).toMatchObject({
      kind: "invoice", idempotency_key: "cs_test_1", status: "issued", series: "TEST", number: "0001",
      amount_cents: 9900, currency: "EUR", exchange_rate: 4.9765, total_ron_cents: 49267, rate_date: "2026-12-11",
    });
    const req = provider.calls[0].req as InvoiceRequest;
    expect(req.idempotencyKey).toBe("cs_test_1");
    expect(req.currency).toBe("EUR");
    expect(req.issueDate).toBe("2026-12-11");
    expect(req.mentions).toContain("Neplătitor TVA conform art. 310");
    expect(req.mentions).toContain("Curs BNR 4.9765");
  });

  it("is idempotent: a second call (webhook + /confirm) never issues again", async () => {
    const { sb, provider, deps } = setup();
    await ensureInvoice(sb, "o1", deps);
    const again = await ensureInvoice(sb, "o1", deps);
    expect(again.result).toBe("exists");
    expect(provider.calls).toHaveLength(1);
    expect(sb.tables.package_invoices).toHaveLength(1);
  });

  it("two racing calls → one provider call", async () => {
    const { sb, provider, deps } = setup();
    const rs = await Promise.all([ensureInvoice(sb, "o1", deps), ensureInvoice(sb, "o1", deps)]);
    expect(rs.map((r) => r.result).sort()).toEqual(["in-progress", "issued"]);
    expect(provider.calls).toHaveLength(1);
  });

  it("B2C: 13 zeros instead of CNP", async () => {
    const { sb, provider, deps } = setup(person);
    await ensureInvoice(sb, "o1", deps);
    const b = (provider.calls[0].req as InvoiceRequest).buyer;
    expect(b).toMatchObject({ type: "person", taxId: NO_CNP, vatPayer: false, countyCode: "RO-IF", city: "Snagov", email: "ion@example.com" });
  });

  it("B2B: CUI (without RO), VAT payer flag, sector as locality in București", async () => {
    const { sb, provider, deps } = setup(company);
    await ensureInvoice(sb, "o1", deps);
    const b = (provider.calls[0].req as InvoiceRequest).buyer;
    expect(b).toMatchObject({ type: "company", taxId: "35294600", vatPayer: true, regCom: "J40/14760/2015", countyCode: "RO-B", city: "SECTOR5" });
  });

  it("provider down → row in error, the next call retries and issues", async () => {
    const { sb, provider, deps } = setup();
    provider.failNext();
    const first = await ensureInvoice(sb, "o1", deps);
    expect(first.result).toBe("error");
    expect(sb.tables.package_invoices[0].status).toBe("error");
    const second = await ensureInvoice(sb, "o1", deps);
    expect(second.result).toBe("issued");
    expect(sb.tables.package_invoices[0]).toMatchObject({ status: "issued", attempts: 2, error: null });
  });

  it("a stale 'to_issue' row (crash mid-call) is taken over", async () => {
    const { sb, deps } = setup();
    sb.tables.package_invoices.push({
      id: "inv1", order_id: "o1", kind: "invoice", idempotency_key: "cs_test_1", status: "to_issue", attempts: 1,
      amount_cents: 9900, currency: "EUR", updated_at: new Date(NOW.getTime() - STALE_MS - 1000).toISOString(),
    });
    const r = await ensureInvoice(sb, "o1", deps);
    expect(r.result).toBe("issued");
  });

  it("no billing data → error, nothing sent to the provider", async () => {
    const { sb, provider, deps } = setup(null);
    const r = await ensureInvoice(sb, "o1", deps);
    expect(r.result).toBe("error");
    expect(provider.calls).toHaveLength(0);
  });

  it("not paid → nothing", async () => {
    const { sb, deps } = setup(person, { status: "pending" });
    expect((await ensureInvoice(sb, "o1", deps)).result).toBe("not-paid");
  });

  it("provider not configured → error row", async () => {
    const { sb } = setup();
    const r = await ensureInvoice(sb, "o1", { env: ON, provider: null, rate, now: NOW });
    expect(r.result).toBe("error");
    expect(sb.tables.package_invoices[0].error).toMatch(/not configured/);
  });

  it("migration 019 missing → not-ready", async () => {
    const sb = { from: () => { throw Object.assign(new Error("relation does not exist"), { code: "42P01" }); } };
    expect((await ensureInvoice(sb, "o1", { env: ON, rate, now: NOW })).result).toBe("not-ready");
  });
});

describe("ensureStorno", () => {
  const refund = (amount: number) => ({ paymentIntent: "pi_1", chargeId: "ch_1", amountRefundedCents: amount });

  it("off → disabled", async () => {
    const { sb } = setup();
    expect((await ensureStorno(sb, refund(9900), { env: {} })).result).toBe("disabled");
  });

  it("full refund → one storno referencing the invoice; repeated webhook → no second storno", async () => {
    const { sb, provider, deps } = setup();
    await ensureInvoice(sb, "o1", deps);
    const r = await ensureStorno(sb, refund(9900), deps);
    expect(r.result).toBe("issued");
    const storno = sb.tables.package_invoices.find((x) => x.kind === "storno");
    expect(storno).toMatchObject({ amount_cents: 9900, idempotency_key: "refund-ch_1-9900", total_ron_cents: -49267 });
    expect((provider.calls[1].req as { original: unknown }).original).toEqual({ series: "TEST", number: "0001" });
    expect((await ensureStorno(sb, refund(9900), deps)).result).toBe("exists");
    expect(provider.calls).toHaveLength(2);
  });

  it("partial refunds → one storno per refund for the difference", async () => {
    const { sb, deps } = setup();
    await ensureInvoice(sb, "o1", deps);
    await ensureStorno(sb, refund(3000), deps);
    await ensureStorno(sb, refund(9900), deps);
    const amounts = sb.tables.package_invoices.filter((x) => x.kind === "storno").map((x) => x.amount_cents);
    expect(amounts).toEqual([3000, 6900]);
    expect((await ensureStorno(sb, refund(9900), deps)).result).toBe("exists");
  });

  it("refund of a payment without an issued invoice → no-invoice (alerted by the caller)", async () => {
    const { sb, deps } = setup();
    expect((await ensureStorno(sb, refund(9900), deps)).result).toBe("no-invoice");
  });

  it("refund of something that is not a package → no-order", async () => {
    const { sb, deps } = setup();
    expect((await ensureStorno(sb, { ...refund(100), paymentIntent: "pi_sub" }, deps)).result).toBe("no-order");
  });
});

describe("roDate", () => {
  it("uses the Romanian day (23:30 UTC on 31 Dec = 1 Jan in Bucharest)", () => {
    expect(roDate(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
  });
});
