/**
 * 4.10 — the two calls the payment routes make. SERVER ONLY.
 * They never throw: invoicing problems are logged + sent to Sentry, and the
 * payment flow (download, webhook 200) goes on (R12 §9.1).
 */
import * as Sentry from "@sentry/nextjs";
import { isInvoicingEnabled } from "./config";
import { ensureInvoice, ensureStorno, type IssueDeps, type RefundInfo } from "./issue";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Sb = any;

export async function invoicePaidOrder(sb: Sb, orderId: string, source: string, deps: IssueDeps = {}): Promise<void> {
  if (!isInvoicingEnabled(deps.env ?? process.env)) return;
  try {
    const r = await ensureInvoice(sb, orderId, deps);
    console.log("[invoicing] invoice", { orderId, source, result: r.result });
    if (r.result === "error" || r.result === "not-ready") {
      Sentry.captureMessage("Package invoice not issued", {
        level: "warning",
        tags: { source, action: "invoice" },
        extra: { orderId, result: r.result, error: "error" in r ? r.error : undefined },
      });
    }
  } catch (e) {
    Sentry.captureException(e, { tags: { source, action: "invoice" } });
  }
}

export async function stornoRefund(sb: Sb, refund: RefundInfo, source: string, deps: IssueDeps = {}): Promise<void> {
  if (!isInvoicingEnabled(deps.env ?? process.env)) return;
  try {
    const r = await ensureStorno(sb, refund, deps);
    console.log("[invoicing] storno", { charge: refund.chargeId, source, result: r.result });
    if (r.result === "error" || r.result === "no-invoice" || r.result === "not-ready") {
      Sentry.captureMessage("Package refund without storno", {
        level: "warning",
        tags: { source, action: "storno" },
        extra: { charge: refund.chargeId, result: r.result, error: "error" in r ? r.error : undefined },
      });
    }
  } catch (e) {
    Sentry.captureException(e, { tags: { source, action: "storno" } });
  }
}
