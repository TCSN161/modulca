/**
 * 4.10 — invoice rows (`package_invoices`) and billing data (`package_billing`),
 * migration 019. SERVICE ROLE only (API routes, Stripe webhook).
 *
 * The real guard against double invoices is the UNIQUE `idempotency_key`:
 * the first caller inserts the row ("to_issue") and talks to the provider;
 * a second caller (webhook + /confirm racing, Stripe retries) sees the row
 * and stops. A row left in "error", or stuck in "to_issue" for more than
 * STALE_MS, is taken over again with a guarded update (attempts must match).
 */
import type { BillingInput, InvoiceKind, InvoiceStatus } from "./types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Sb = any;

export const STALE_MS = 5 * 60_000;

/** Version of the checkout consent text (withdrawal waiver) stored with the billing data. */
export const CONSENT_VERSION = "2026-12-11";

export interface InvoiceRow {
  id: string;
  order_id: string | null;
  user_id: string | null;
  kind: InvoiceKind;
  idempotency_key: string;
  stripe_ref: string | null;
  status: InvoiceStatus;
  provider: string | null;
  series: string | null;
  number: string | null;
  url: string | null;
  amount_cents: number;
  currency: string;
  exchange_rate: number | null;
  total_ron_cents: number | null;
  livemode: boolean;
  attempts: number;
  error: string | null;
  updated_at: string;
}

export interface BillingRow {
  order_id: string;
  buyer: BillingInput & { email?: string };
  consent_at: string | null;
}

/** Table or column missing: migration 019 not applied yet. */
export function isMissing(err: { code?: string } | null | undefined): boolean {
  return !!err && ["42P01", "42703", "PGRST204", "PGRST205"].includes(err.code ?? "");
}

export async function saveBilling(
  sb: Sb,
  row: { orderId: string; userId: string | null; buyer: BillingInput; email: string; consentAt: string | null },
): Promise<void> {
  const { error } = await sb.from("package_billing").upsert(
    {
      order_id: row.orderId,
      user_id: row.userId,
      buyer: { ...row.buyer, email: row.email },
      consent_at: row.consentAt,
      consent_version: row.consentAt ? CONSENT_VERSION : null,
    },
    { onConflict: "order_id" },
  );
  if (error) throw error;
}

export async function loadBilling(sb: Sb, orderId: string): Promise<BillingRow | null> {
  const { data, error } = await sb.from("package_billing").select("order_id, buyer, consent_at").eq("order_id", orderId).maybeSingle();
  if (error) throw error;
  return (data as BillingRow | null) ?? null;
}

export type Claim =
  | { claimed: true; row: InvoiceRow }
  | { claimed: false; row: InvoiceRow; why: "done" | "in-progress" };

const DONE: InvoiceStatus[] = ["issued", "sent_spv", "accepted"];

/**
 * Take the right to issue the document with this key. Exactly one caller gets
 * `claimed: true` for a fresh key; done rows are never issued again.
 */
export async function claimInvoice(
  sb: Sb,
  fresh: Omit<InvoiceRow, "id" | "status" | "attempts" | "error" | "series" | "number" | "url" | "exchange_rate" | "total_ron_cents" | "updated_at">,
  now: Date = new Date(),
): Promise<Claim> {
  const ins = await sb
    .from("package_invoices")
    .insert({ ...fresh, status: "to_issue", attempts: 1, updated_at: now.toISOString() })
    .select("*")
    .single();
  if (!ins.error) return { claimed: true, row: ins.data as InvoiceRow };
  if (ins.error.code !== "23505") throw ins.error;

  const { data, error } = await sb.from("package_invoices").select("*").eq("idempotency_key", fresh.idempotency_key).maybeSingle();
  if (error) throw error;
  const row = data as InvoiceRow | null;
  // Unique hit on another index (one invoice per order) with a different key: never issue a second one.
  if (!row) throw new Error(`invoice row conflict for order ${fresh.order_id} (different idempotency key)`);
  if (DONE.includes(row.status)) return { claimed: false, row, why: "done" };
  const fresh_ = now.getTime() - new Date(row.updated_at).getTime() < STALE_MS;
  if (row.status === "to_issue" && fresh_) return { claimed: false, row, why: "in-progress" };

  // "error" or a stale "to_issue": retry, but only one caller wins (attempts must still match).
  const upd = await sb
    .from("package_invoices")
    .update({ status: "to_issue", attempts: row.attempts + 1, updated_at: now.toISOString(), error: null })
    .eq("id", row.id)
    .eq("attempts", row.attempts)
    .select("*");
  if (upd.error) throw upd.error;
  const won = ((upd.data as InvoiceRow[] | null) ?? [])[0];
  return won ? { claimed: true, row: won } : { claimed: false, row, why: "in-progress" };
}

export async function finishInvoice(sb: Sb, id: string, patch: Partial<InvoiceRow> & { issued_at?: string; rate_date?: string }): Promise<void> {
  const { error } = await sb.from("package_invoices").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
}

export async function findInvoice(sb: Sb, orderId: string): Promise<InvoiceRow | null> {
  const { data, error } = await sb.from("package_invoices").select("*").eq("order_id", orderId).eq("kind", "invoice").maybeSingle();
  if (error) throw error;
  return (data as InvoiceRow | null) ?? null;
}

export async function listStornos(sb: Sb, orderId: string): Promise<InvoiceRow[]> {
  const { data, error } = await sb.from("package_invoices").select("*").eq("order_id", orderId).eq("kind", "storno");
  if (error) throw error;
  return (data as InvoiceRow[] | null) ?? [];
}
