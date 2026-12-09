import { describe, expect, it } from "vitest";
import { decideOrderPaid, markOrderPaid, markOrderRefunded, PACKAGE_KIND } from "./orders";

type Row = Record<string, unknown>;

/** Minimal in-memory stand-in for the supabase-js query builder (update / select / eq / maybeSingle). */
function fakeSb(rows: Row[]) {
  const updates: Row[] = [];
  const from = () => {
    const filters: [string, unknown][] = [];
    let patch: Row | null = null;
    const match = () => rows.filter((r) => filters.every(([k, v]) => r[k] === v));
    const run = () => {
      const hit = match();
      if (patch) for (const r of hit) { Object.assign(r, patch); updates.push({ ...patch }); }
      return { data: hit.map((r) => ({ ...r })), error: null };
    };
    const q = {
      update(p: Row) { patch = p; return q; },
      select() { return q; },
      eq(k: string, v: unknown) { filters.push([k, v]); return q; },
      maybeSingle() { const r = run(); return Promise.resolve({ data: r.data[0] ?? null, error: null }); },
      then(res: (v: unknown) => unknown) { return Promise.resolve(run()).then(res); },
    };
    return q;
  };
  return { sb: { from }, updates };
}

const session = (over: Record<string, unknown> = {}) => ({
  id: "cs_test_1",
  mode: "payment" as const,
  payment_status: "paid" as const,
  amount_total: 9900,
  payment_intent: "pi_1",
  metadata: { kind: PACKAGE_KIND, orderId: "o1", projectId: "p1" },
  ...over,
});

const order = (over: Row = {}): Row => ({
  id: "o1", status: "pending", stripe_session_id: "cs_test_1", amount_cents: 9900, stripe_payment_intent: null, paid_at: null, ...over,
});

describe("decideOrderPaid", () => {
  it("ignores subscriptions and unpaid sessions", () => {
    expect(decideOrderPaid(session({ mode: "subscription" }) as never)).toEqual({ ok: false, reason: "not-a-package" });
    expect(decideOrderPaid(session({ metadata: { kind: "other" } }) as never)).toEqual({ ok: false, reason: "not-a-package" });
    expect(decideOrderPaid(session({ payment_status: "unpaid" }) as never)).toEqual({ ok: false, reason: "not-paid" });
    expect(decideOrderPaid(session({ metadata: { kind: PACKAGE_KIND } }) as never)).toEqual({ ok: false, reason: "no-order" });
  });
  it("reads order, session, payment intent and amount", () => {
    expect(decideOrderPaid(session() as never)).toEqual({ ok: true, orderId: "o1", sessionId: "cs_test_1", paymentIntent: "pi_1", amountCents: 9900 });
  });
});

describe("markOrderPaid (webhook + success page)", () => {
  it("marks a pending order once; repeats are no-ops (idempotent)", async () => {
    const rows = [order()];
    const { sb, updates } = fakeSb(rows);
    const now = new Date("2026-12-09T10:00:00Z");
    expect(await markOrderPaid(sb, session() as never, now)).toBe("marked");
    expect(rows[0]).toMatchObject({ status: "paid", paid_at: now.toISOString(), stripe_payment_intent: "pi_1" });
    expect(await markOrderPaid(sb, session() as never, new Date("2026-12-10T00:00:00Z"))).toBe("already-paid");
    expect(await markOrderPaid(sb, session() as never)).toBe("already-paid");
    expect(updates).toHaveLength(1);
    expect(rows[0].paid_at).toBe(now.toISOString()); // first payment date kept
  });

  it("refuses a different session or amount", async () => {
    const { sb } = fakeSb([order({ stripe_session_id: "cs_other" })]);
    expect(await markOrderPaid(sb, session() as never)).toBe("mismatch");
    const two = fakeSb([order()]);
    expect(await markOrderPaid(two.sb, session({ amount_total: 100 }) as never)).toBe("mismatch");
    expect(two.updates).toHaveLength(0);
  });

  it("never re-opens a refunded order", async () => {
    const rows = [order({ status: "refunded" })];
    const { sb, updates } = fakeSb(rows);
    expect(await markOrderPaid(sb, session() as never)).toBe("mismatch");
    expect(rows[0].status).toBe("refunded");
    expect(updates).toHaveLength(0);
  });

  it("ignores non-package sessions without touching the table", async () => {
    const { sb, updates } = fakeSb([order()]);
    expect(await markOrderPaid(sb, session({ mode: "subscription" }) as never)).toBe("ignored");
    expect(updates).toHaveLength(0);
  });
});

describe("markOrderRefunded", () => {
  it("refunds only paid orders of that payment intent, once", async () => {
    const rows = [order({ status: "paid", stripe_payment_intent: "pi_1" }), order({ id: "o2", status: "paid", stripe_payment_intent: "pi_2" })];
    const { sb } = fakeSb(rows);
    expect(await markOrderRefunded(sb, "pi_1")).toBe(1);
    expect(await markOrderRefunded(sb, "pi_1")).toBe(0);
    expect(rows.map((r) => r.status)).toEqual(["refunded", "paid"]);
  });
});
