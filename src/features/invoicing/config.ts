/**
 * 4.10 — SERVER config for invoicing: the flag, the provider choice and the
 * safety rules of R12 §9.4. Everything is OFF unless the server env says so.
 *
 *   INVOICING_ENABLED=1     ask billing data at checkout + issue invoices (default off)
 *   INVOICING_PROVIDER      "mock" (default) | "oblio"
 *   INVOICE_SERIES          the web series agreed with the accountant (required for oblio)
 *   OBLIO_EMAIL             Oblio login email (API client_id)
 *   OBLIO_API_SECRET        Oblio "Setari > Date cont" API secret
 *
 * Rules:
 *  - a TEST-mode order (livemode = false) ALWAYS goes to the mock: Oblio has no
 *    test environment, a real call would create a real invoice sent to ANAF;
 *  - "oblio" with a missing variable → the provider is disabled (null): the
 *    invoice row stays "error" and checkout with a live key is refused.
 */
import { createMockProvider } from "./mock";
import { createOblioProvider } from "./oblio";
import type { InvoiceProvider } from "./types";

type Env = Record<string, string | undefined>;

const on = (v: string | undefined) => v === "1" || v === "true";

export function isInvoicingEnabled(env: Env = process.env): boolean {
  return on(env.INVOICING_ENABLED);
}

export type ProviderName = "mock" | "oblio";

export function providerName(env: Env = process.env): ProviderName {
  return env.INVOICING_PROVIDER === "oblio" ? "oblio" : "mock";
}

/** Series used for both invoices and stornos ("TEST" for the mock). */
export function invoiceSeries(env: Env = process.env, livemode = true): string {
  if (!livemode || providerName(env) === "mock") return env.INVOICE_SERIES?.trim() || "TEST";
  return env.INVOICE_SERIES?.trim() ?? "";
}

/** True when the real provider has every variable it needs. */
export function isOblioConfigured(env: Env = process.env): boolean {
  return !!(env.OBLIO_EMAIL?.trim() && env.OBLIO_API_SECRET?.trim() && env.INVOICE_SERIES?.trim());
}

/**
 * Live payments may be taken only when an invoice can be issued for them:
 * invoicing on, provider = oblio, fully configured.
 */
export function canInvoiceLive(env: Env = process.env): boolean {
  return isInvoicingEnabled(env) && providerName(env) === "oblio" && isOblioConfigured(env);
}

let mockSingleton: InvoiceProvider | null = null;

/**
 * Provider for one order. null = invoicing off, or oblio chosen but not configured.
 * `fetchImpl` is injectable for tests (no real HTTP in tests).
 */
export function getInvoiceProvider(
  livemode: boolean,
  env: Env = process.env,
  fetchImpl: typeof fetch = fetch,
): InvoiceProvider | null {
  if (!isInvoicingEnabled(env)) return null;
  if (!livemode || providerName(env) === "mock") {
    mockSingleton ??= createMockProvider();
    return mockSingleton;
  }
  if (!isOblioConfigured(env)) return null;
  return createOblioProvider({
    email: env.OBLIO_EMAIL!.trim(),
    secret: env.OBLIO_API_SECRET!.trim(),
    fetchImpl,
  });
}
