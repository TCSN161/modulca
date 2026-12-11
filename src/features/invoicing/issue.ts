/**
 * 4.10 — issue the invoice of a paid package order, and the storno of a refund.
 * Called by /api/packages/confirm and the Stripe webhook (both may run for the
 * same payment: the unique idempotency key makes the second one a no-op).
 *
 * Never throws for business reasons: the result says what happened, and the
 * caller logs / alerts. Invoicing never blocks the download (R12 §9.1).
 */
import { COMPANY } from "@/shared/config/company";
import { fetchBnrRate, toRonCents, type BnrRate } from "./bnr";
import { billingErrors, normalizeBilling, toBuyer } from "./buyer";
import { getInvoiceProvider, invoiceSeries, isInvoicingEnabled } from "./config";
import { claimInvoice, findInvoice, finishInvoice, isMissing, listStornos, loadBilling, type InvoiceRow } from "./store";
import type { Buyer, InvoiceProvider } from "./types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Sb = any;
type Env = Record<string, string | undefined>;

export interface IssueDeps {
  env?: Env;
  /** Provider override (tests); default = config.ts choice for the order's mode. */
  provider?: InvoiceProvider | null;
  rate?: (currency: string) => Promise<BnrRate>;
  now?: Date;
}

export type IssueResult =
  | { result: "disabled" | "not-ready" | "not-paid" | "in-progress" }
  | { result: "issued" | "exists"; row: InvoiceRow }
  | { result: "error"; error: string; row?: InvoiceRow };

interface OrderForInvoice {
  id: string;
  user_id: string | null;
  level: string;
  status: string;
  amount_cents: number;
  currency: string;
  livemode: boolean;
  stripe_session_id: string | null;
  stripe_payment_intent: string | null;
}

/** YYYY-MM-DD in Romania (the invoice date). */
export function roDate(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

/** Service line on the invoice (exact wording: R12 §8 q.10, to confirm with the accountant). */
export function lineName(level: string): string {
  // 5.35: P3 = annex by notification (art. 294), not "without a building permit".
  if (level === "P3") return "Documentație tehnică pachet P3 — anexă prin notificare (art. 294 CATUC), proiect de semnat de arhitect, livrată online";
  return `Documentație tehnică pachet ${level} — anexă fără autorizație de construire (art. 299 CATUC), livrată online`;
}

export function invoiceMentions(rate: BnrRate | null, currency: string): string {
  const parts = [COMPANY.vat.invoiceNote, "Plătit cu cardul online (Stripe)."];
  if (rate && currency.toUpperCase() !== "RON") parts.push(`Curs BNR ${rate.rate.toFixed(4)} RON/${currency.toUpperCase()} din ${rate.date}.`);
  return parts.join(" ");
}

const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 500);

async function rateFor(currency: string, deps: IssueDeps): Promise<BnrRate> {
  if (currency.toUpperCase() === "RON") return { rate: 1, date: roDate(deps.now ?? new Date()) };
  return (deps.rate ?? ((c) => fetchBnrRate(c)))(currency.toUpperCase());
}

async function buyerOf(sb: Sb, orderId: string): Promise<Buyer | string> {
  const billing = await loadBilling(sb, orderId);
  if (!billing) return "no billing data for this order";
  const input = normalizeBilling(billing.buyer);
  const errs = billingErrors(input);
  if (errs.length) return `invalid billing data: ${errs.join(", ")}`;
  return toBuyer(input, typeof billing.buyer.email === "string" ? billing.buyer.email : "");
}

/** Issue the invoice of one paid order, once. */
export async function ensureInvoice(sb: Sb, orderId: string, deps: IssueDeps = {}): Promise<IssueResult> {
  const env = deps.env ?? process.env;
  if (!isInvoicingEnabled(env)) return { result: "disabled" };
  const now = deps.now ?? new Date();
  try {
    const { data, error } = await sb.from("package_orders").select("*").eq("id", orderId).maybeSingle();
    if (error) throw error;
    const order = data as OrderForInvoice | null;
    // A refunded order still gets its invoice (then the storno), so the books match Stripe.
    if (!order || !["paid", "refunded"].includes(order.status) || !order.stripe_session_id) return { result: "not-paid" };

    const provider = deps.provider !== undefined ? deps.provider : getInvoiceProvider(order.livemode, env);
    const claim = await claimInvoice(sb, {
      order_id: order.id,
      user_id: order.user_id,
      kind: "invoice",
      idempotency_key: order.stripe_session_id,
      stripe_ref: order.stripe_payment_intent,
      provider: provider?.name ?? null,
      amount_cents: order.amount_cents,
      currency: order.currency.toUpperCase(),
      livemode: order.livemode,
    }, now);
    if (!claim.claimed) return claim.why === "done" ? { result: "exists", row: claim.row } : { result: "in-progress" };
    const row = claim.row;

    const fail = async (msg: string): Promise<IssueResult> => {
      await finishInvoice(sb, row.id, { status: "error", error: msg });
      return { result: "error", error: msg, row };
    };
    if (!provider) return fail("invoicing provider not configured (INVOICING_PROVIDER / OBLIO_* / INVOICE_SERIES)");
    const buyer = await buyerOf(sb, order.id);
    if (typeof buyer === "string") return fail(buyer);

    try {
      const rate = await rateFor(order.currency, deps);
      const doc = await provider.createInvoice({
        idempotencyKey: order.stripe_session_id,
        series: invoiceSeries(env, order.livemode),
        issueDate: roDate(now),
        buyer,
        lineName: lineName(order.level),
        amountCents: order.amount_cents,
        currency: order.currency.toUpperCase(),
        exchangeRate: rate.rate,
        mentions: invoiceMentions(rate, order.currency),
        language: buyer.country === "RO" ? "RO" : "EN",
      });
      const done: Partial<InvoiceRow> & { issued_at: string; rate_date: string } = {
        status: "issued",
        provider: provider.name,
        series: doc.series,
        number: doc.number,
        url: doc.url,
        exchange_rate: rate.rate,
        rate_date: rate.date,
        total_ron_cents: toRonCents(order.amount_cents, rate.rate),
        error: null,
        issued_at: now.toISOString(),
      };
      await finishInvoice(sb, row.id, done);
      return { result: "issued", row: { ...row, ...done } };
    } catch (e) {
      return fail(errMsg(e));
    }
  } catch (e) {
    if (isMissing(e as { code?: string })) return { result: "not-ready" };
    return { result: "error", error: errMsg(e) };
  }
}

export interface RefundInfo {
  paymentIntent: string;
  chargeId: string;
  /** Cumulative refunded amount on the charge (Stripe `amount_refunded`). */
  amountRefundedCents: number;
}

export type StornoResult = IssueResult | { result: "no-order" | "no-invoice" | "nothing-to-reverse" };

/**
 * Storno for a refund (full or partial). Key = charge + cumulative refunded
 * amount, so every new refund on the charge gets one storno for the difference.
 */
export async function ensureStorno(sb: Sb, refund: RefundInfo, deps: IssueDeps = {}): Promise<StornoResult> {
  const env = deps.env ?? process.env;
  if (!isInvoicingEnabled(env)) return { result: "disabled" };
  const now = deps.now ?? new Date();
  try {
    const { data, error } = await sb.from("package_orders").select("*").eq("stripe_payment_intent", refund.paymentIntent).maybeSingle();
    if (error) throw error;
    const order = data as OrderForInvoice | null;
    if (!order) return { result: "no-order" };
    const original = await findInvoice(sb, order.id);
    if (!original || !original.series || !original.number || !["issued", "sent_spv", "accepted"].includes(original.status)) {
      return { result: "no-invoice" };
    }
    const key = `refund-${refund.chargeId}-${refund.amountRefundedCents}`;
    const reversed = (await listStornos(sb, order.id))
      .filter((s) => s.idempotency_key !== key && s.status !== "error")
      .reduce((sum, s) => sum + s.amount_cents, 0);
    const toReverse = Math.min(refund.amountRefundedCents, original.amount_cents) - reversed;
    if (toReverse <= 0) return { result: "nothing-to-reverse" };

    const provider = deps.provider !== undefined ? deps.provider : getInvoiceProvider(order.livemode, env);
    const claim = await claimInvoice(sb, {
      order_id: order.id,
      user_id: order.user_id,
      kind: "storno",
      idempotency_key: key,
      stripe_ref: refund.chargeId,
      provider: provider?.name ?? null,
      amount_cents: toReverse,
      currency: original.currency,
      livemode: order.livemode,
    }, now);
    if (!claim.claimed) return claim.why === "done" ? { result: "exists", row: claim.row } : { result: "in-progress" };
    const row = claim.row;
    const fail = async (msg: string): Promise<StornoResult> => {
      await finishInvoice(sb, row.id, { status: "error", error: msg });
      return { result: "error", error: msg, row };
    };
    if (!provider) return fail("invoicing provider not configured");
    const buyer = await buyerOf(sb, order.id);
    if (typeof buyer === "string") return fail(buyer);

    try {
      // The storno reverses at the original invoice's rate (R12 §8 q.9: to confirm).
      const rate: BnrRate = { rate: original.exchange_rate ?? 1, date: roDate(now) };
      const doc = await provider.createStorno({
        idempotencyKey: key,
        series: invoiceSeries(env, order.livemode),
        issueDate: roDate(now),
        original: { series: original.series, number: original.number },
        amountCents: toReverse,
        fullAmountCents: original.amount_cents,
        currency: original.currency,
        exchangeRate: rate.rate,
        buyer,
        lineName: `Storno ${original.series} ${original.number} — ${lineName(order.level)}`,
        mentions: `${COMPANY.vat.invoiceNote} Rambursare Stripe ${refund.chargeId}.`,
        language: buyer.country === "RO" ? "RO" : "EN",
      });
      const done: Partial<InvoiceRow> & { issued_at: string } = {
        status: "issued",
        provider: provider.name,
        series: doc.series,
        number: doc.number,
        url: doc.url,
        exchange_rate: rate.rate,
        total_ron_cents: -toRonCents(toReverse, rate.rate),
        error: null,
        issued_at: now.toISOString(),
      };
      await finishInvoice(sb, row.id, done);
      return { result: "issued", row: { ...row, ...done } };
    } catch (e) {
      return fail(errMsg(e));
    }
  } catch (e) {
    if (isMissing(e as { code?: string })) return { result: "not-ready" };
    return { result: "error", error: errMsg(e) };
  }
}
