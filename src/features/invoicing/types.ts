/**
 * 4.10 — invoicing for one-off payments (P2 first), as designed in
 * docs/research/2026-12-10-R12-factura-tva-efactura-P2.md §9.
 *
 * Stripe only collects the money; a Romanian invoicing tool with an API
 * (Oblio by default, the accountant's tool later if it has one) issues the
 * invoice and sends it to e-Factura (SPV). The provider sits behind
 * `InvoiceProvider`, so the tool can be swapped without touching the hooks.
 *
 * Pure types: safe to import from the browser (the billing form) and the server.
 */

export type BuyerType = "person" | "company";

/** Billing data typed by the buyer at checkout (R12 §9.2). Not the site address. */
export interface BillingInput {
  buyerType: BuyerType;
  /** Person's full name or company name. */
  name: string;
  /** ISO 3166-1 alpha-2, "RO" by default. */
  country: string;
  /** Romanian county code (ISO 3166-2:RO without "RO-", e.g. "IF", "B"); free text abroad. */
  county: string;
  /** Locality; for București the sector is chosen separately. */
  city: string;
  /** 1–6, only when county = "B". */
  sector?: string;
  /** Street and number (and block / flat). */
  street: string;
  /** Company only: CUI / CIF (with or without "RO"). */
  cui?: string;
  /** Company only, optional. */
  regCom?: string;
  /** Person only: "I want immediate delivery and lose the 14-day withdrawal right" (R12: required for consumers; exact text to confirm). */
  waiveWithdrawal?: boolean;
}

/** Validated, normalised buyer as it goes on the invoice. */
export interface Buyer {
  type: BuyerType;
  name: string;
  /** B2C: 13 zeros (no CNP collected, R12 §9.2). B2B: the CUI without "RO". */
  taxId: string;
  /** B2B: true when the CUI was typed with the "RO" prefix (VAT payer). */
  vatPayer: boolean;
  regCom: string;
  country: string;
  /** County name as printed ("Ilfov", "București"); abroad = what was typed. */
  countyName: string;
  /** "RO-IF", "RO-B"…; "" abroad. */
  countyCode: string;
  city: string;
  street: string;
  email: string;
}

export type InvoiceKind = "invoice" | "storno";

/** Lifecycle of one row in `package_invoices` (migration 019). */
export type InvoiceStatus = "to_issue" | "issued" | "sent_spv" | "accepted" | "error";

export interface InvoiceRequest {
  /** Stripe Checkout Session id: the same payment never gets two invoices. */
  idempotencyKey: string;
  series: string;
  /** YYYY-MM-DD (Europe/Bucharest). */
  issueDate: string;
  buyer: Buyer;
  /** One service line (the package). */
  lineName: string;
  /** Amount charged, in cents of `currency`. */
  amountCents: number;
  /** "EUR". */
  currency: string;
  /** BNR rate RON per 1 unit of `currency` (4 decimals). */
  exchangeRate: number;
  /** Printed mentions: the VAT exemption note (company.ts) + payment by card. */
  mentions: string;
  /** "RO" | "EN" — invoice language. */
  language: "RO" | "EN";
}

export interface StornoRequest {
  /** Stripe refund reference: the same refund never gets two stornos. */
  idempotencyKey: string;
  series: string;
  issueDate: string;
  original: { series: string; number: string };
  /** Cents to reverse (≤ original). Equal to the original = full storno. */
  amountCents: number;
  fullAmountCents: number;
  currency: string;
  exchangeRate: number;
  buyer: Buyer;
  lineName: string;
  mentions: string;
  language: "RO" | "EN";
}

export interface IssuedDoc {
  /** Provider's own id (Oblio: "SERIES-NUMBER"). */
  providerId: string;
  series: string;
  number: string;
  /** Link to the PDF at the provider, when it gives one. */
  url: string | null;
}

export interface DocStatus {
  status: InvoiceStatus;
  /** Provider's text, e.g. the SPV message. */
  message: string | null;
}

export interface InvoiceProvider {
  /** "oblio" | "mock". */
  readonly name: string;
  createInvoice(req: InvoiceRequest): Promise<IssuedDoc>;
  createStorno(req: StornoRequest): Promise<IssuedDoc>;
  /** e-Factura (SPV) state of an issued document. */
  getStatus(doc: { series: string; number: string }): Promise<DocStatus>;
}
