/**
 * 4.10 — Oblio adapter (https://www.oblio.eu/api, read 11 Dec 2026). Plain
 * `fetch`, no SDK. SERVER ONLY: the secret comes from the server env.
 *
 * Endpoints used:
 *   POST /api/authorize/token          client_id = login email, client_secret = API secret
 *   POST /api/docs/invoice             invoice (JSON); a storno is an invoice with
 *                                      referenceDocument { type: "Factura", seriesName, number, refund: 1 }
 *   POST /api/docs/einvoice            send to e-Factura (SPV)
 *   GET  /api/docs/invoice/list        withEinvoiceStatus=1 → einvoiceStatus.code
 *
 * Not documented by Oblio (handled conservatively here, see the runbook):
 *  - no test environment → config.ts never calls Oblio for TEST-mode orders;
 *  - `idempotencyKey` is listed for proformas / delete, "identical" for invoices:
 *    sent, but our own unique DB row is the real guard against duplicates;
 *  - partial storno is not documented → refused here (row = error, done by hand).
 */
import { COMPANY } from "@/shared/config/company";
import type { DocStatus, InvoiceProvider, InvoiceRequest, IssuedDoc, StornoRequest } from "./types";

export const OBLIO_BASE = "https://www.oblio.eu/api";

export interface OblioOptions {
  email: string;
  secret: string;
  fetchImpl?: typeof fetch;
  /** Seller CIF; default = MCA SRL from company.ts. */
  cif?: string;
  now?: () => number;
}

type OblioResponse<T> = { status?: number; statusMessage?: string; data?: T };

/** Token cache per account (Oblio tokens live ~3600 s; refreshed 5 min early). */
const tokens = new Map<string, { token: string; until: number }>();

export function clearOblioTokenCache(): void {
  tokens.clear();
}

export class OblioError extends Error {
  constructor(message: string, readonly httpStatus: number) {
    super(message);
    this.name = "OblioError";
  }
}

/** Oblio's e-Factura code → our status (-1 not sent, 0 processing, 1 OK, 2 errors). */
export function spvStatus(code: number | undefined): DocStatus["status"] {
  if (code === 1) return "accepted";
  if (code === 0) return "sent_spv";
  if (code === 2) return "error";
  return "issued";
}

const money = (cents: number) => Math.round(cents) / 100;

function clientOf(b: InvoiceRequest["buyer"]) {
  return {
    cif: b.taxId,
    name: b.name,
    rc: b.regCom || undefined,
    address: b.street,
    state: b.countyName,
    city: b.city,
    country: b.country === "RO" ? "Romania" : b.country,
    email: b.email || undefined,
    vatPayer: b.vatPayer ? 1 : 0,
    save: 0,
  };
}

function productOf(name: string, cents: number, currency: string) {
  return {
    name,
    price: money(cents),
    measuringUnit: "buc",
    currency,
    // MCA SRL is not a VAT payer (art. 310): no VAT on the line. The exact
    // vatName for the account comes from /nomenclature/vat_rates (runbook).
    vatPercentage: 0,
    vatIncluded: 1,
    quantity: 1,
    productType: "Serviciu",
    save: 0,
  };
}

export function createOblioProvider(opts: OblioOptions): InvoiceProvider {
  const f = opts.fetchImpl ?? fetch;
  const cif = opts.cif ?? COMPANY.cui;
  const now = opts.now ?? Date.now;

  async function token(): Promise<string> {
    const hit = tokens.get(opts.email);
    if (hit && hit.until > now()) return hit.token;
    const res = await f(`${OBLIO_BASE}/authorize/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: opts.email, client_secret: opts.secret }).toString(),
    });
    const data = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: string | number };
    if (!res.ok || !data.access_token) throw new OblioError(`Oblio auth failed (${res.status})`, res.status);
    const ttl = Number(data.expires_in) || 3600;
    tokens.set(opts.email, { token: data.access_token, until: now() + (ttl - 300) * 1000 });
    return data.access_token;
  }

  async function call<T>(method: string, path: string, body?: unknown, form = false): Promise<T> {
    const headers: Record<string, string> = { Authorization: `Bearer ${await token()}` };
    let payload: string | undefined;
    if (body !== undefined) {
      headers["Content-Type"] = form ? "application/x-www-form-urlencoded" : "application/json";
      payload = form
        ? new URLSearchParams(body as Record<string, string>).toString()
        : JSON.stringify(body);
    }
    const res = await f(`${OBLIO_BASE}${path}`, { method, headers, body: payload });
    const json = (await res.json().catch(() => ({}))) as OblioResponse<T>;
    if (!res.ok || (json.status !== undefined && json.status !== 200)) {
      if (res.status === 401) tokens.delete(opts.email);
      throw new OblioError(`Oblio ${method} ${path}: ${json.statusMessage ?? res.status}`, res.status);
    }
    return json.data as T;
  }

  const toDoc = (d: { seriesName?: string; number?: string | number; link?: string } | undefined): IssuedDoc => {
    if (!d?.seriesName || d.number === undefined) throw new OblioError("Oblio: no series / number in the answer", 200);
    return { providerId: `${d.seriesName}-${d.number}`, series: d.seriesName, number: String(d.number), url: d.link ?? null };
  };

  /** Ask SPV sending right away (R12: same day). A failure here does not undo the invoice. */
  async function sendToSpv(doc: IssuedDoc): Promise<void> {
    try {
      await call("POST", "/docs/einvoice", { cif, seriesName: doc.series, number: doc.number }, true);
    } catch (e) {
      console.warn("[invoicing] Oblio e-Factura send failed; status check will retry", (e as Error).message);
    }
  }

  return {
    name: "oblio",

    async createInvoice(req: InvoiceRequest): Promise<IssuedDoc> {
      const data = await call<{ seriesName?: string; number?: string | number; link?: string }>("POST", "/docs/invoice", {
        cif,
        client: clientOf(req.buyer),
        issueDate: req.issueDate,
        seriesName: req.series,
        language: req.language,
        precision: 2,
        currency: req.currency,
        exchangeRate: req.exchangeRate,
        products: [productOf(req.lineName, req.amountCents, req.currency)],
        mentions: req.mentions,
        internalNote: `Stripe ${req.idempotencyKey}`,
        // Paid by card through Stripe: record the collection with the invoice.
        collect: { type: "Card", documentNumber: req.idempotencyKey.slice(-20), value: money(req.amountCents), issueDate: req.issueDate },
        idempotencyKey: req.idempotencyKey,
        sendEmail: 0,
      });
      const doc = toDoc(data);
      await sendToSpv(doc);
      return doc;
    },

    async createStorno(req: StornoRequest): Promise<IssuedDoc> {
      if (req.amountCents !== req.fullAmountCents) {
        throw new OblioError("Partial storno is not documented by the Oblio API: issue it by hand in Oblio", 0);
      }
      const data = await call<{ seriesName?: string; number?: string | number; link?: string }>("POST", "/docs/invoice", {
        cif,
        seriesName: req.series,
        issueDate: req.issueDate,
        referenceDocument: { type: "Factura", seriesName: req.original.series, number: Number(req.original.number), refund: 1 },
        mentions: req.mentions,
        internalNote: `Stripe ${req.idempotencyKey}`,
        idempotencyKey: req.idempotencyKey,
      });
      const doc = toDoc(data);
      await sendToSpv(doc);
      return doc;
    },

    async getStatus(doc): Promise<DocStatus> {
      const q = new URLSearchParams({ cif, seriesName: doc.series, number: doc.number, withEinvoiceStatus: "1" });
      const rows = await call<{ einvoiceStatus?: { text?: string; code?: number } }[]>("GET", `/docs/invoice/list?${q}`);
      const s = rows?.[0]?.einvoiceStatus;
      return { status: spvStatus(s?.code), message: s?.text ?? null };
    },
  };
}
