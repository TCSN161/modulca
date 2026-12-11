/**
 * 4.10 — mock invoicing provider: tests, local runs and EVERY Stripe TEST-mode
 * order (config.ts). In memory, no network. Idempotent like the real one
 * should be: the same idempotency key returns the same document.
 */
import type { DocStatus, InvoiceProvider, InvoiceRequest, IssuedDoc, StornoRequest } from "./types";

export interface MockProvider extends InvoiceProvider {
  /** Every request received, in order (tests). */
  readonly calls: { kind: "invoice" | "storno"; req: InvoiceRequest | StornoRequest }[];
  /** Make the next N create calls throw (tests: provider down). */
  failNext(n?: number): void;
}

export function createMockProvider(): MockProvider {
  const byKey = new Map<string, IssuedDoc>();
  const counters = new Map<string, number>();
  const calls: MockProvider["calls"] = [];
  let failures = 0;

  const issue = (kind: "invoice" | "storno", req: InvoiceRequest | StornoRequest): IssuedDoc => {
    calls.push({ kind, req });
    if (failures > 0) {
      failures--;
      throw new Error("mock provider: simulated outage");
    }
    const existing = byKey.get(req.idempotencyKey);
    if (existing) return existing;
    const n = (counters.get(req.series) ?? 0) + 1;
    counters.set(req.series, n);
    const number = String(n).padStart(4, "0");
    const doc: IssuedDoc = { providerId: `mock-${req.series}-${number}`, series: req.series, number, url: null };
    byKey.set(req.idempotencyKey, doc);
    return doc;
  };

  return {
    name: "mock",
    calls,
    failNext(n = 1) {
      failures = n;
    },
    async createInvoice(req) {
      return issue("invoice", req);
    },
    async createStorno(req) {
      return issue("storno", req);
    },
    async getStatus(): Promise<DocStatus> {
      return { status: "accepted", message: "mock: not sent to SPV" };
    },
  };
}
