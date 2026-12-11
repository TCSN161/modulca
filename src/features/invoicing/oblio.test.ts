import { beforeEach, describe, expect, it } from "vitest";
import { clearOblioTokenCache, createOblioProvider, spvStatus } from "./oblio";
import { NO_CNP } from "./buyer";
import type { Buyer, InvoiceRequest } from "./types";

/** Fake fetch: records calls, answers like Oblio. No network. */
function fakeFetch(answers: Record<string, unknown> = {}) {
  const calls: { url: string; init: RequestInit }[] = [];
  const f = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const path = url.replace("https://www.oblio.eu/api", "").split("?")[0];
    const body = path === "/authorize/token"
      ? { access_token: "tok", expires_in: "3600" }
      : answers[path] ?? { status: 200, statusMessage: "Success", data: { seriesName: "MCAW", number: 7, link: "https://www.oblio.eu/doc/x" } };
    return new Response(JSON.stringify(body), { status: (body as { status?: number }).status ?? 200 });
  }) as unknown as typeof fetch;
  return { f, calls };
}

const buyer: Buyer = {
  type: "person", name: "Ion Popescu", taxId: NO_CNP, vatPayer: false, regCom: "", country: "RO",
  countyName: "Ilfov", countyCode: "RO-IF", city: "Snagov", street: "Str. Lacului 3", email: "ion@example.com",
};
const req: InvoiceRequest = {
  idempotencyKey: "cs_live_abc", series: "MCAW", issueDate: "2026-12-11", buyer, lineName: "Pachet P2",
  amountCents: 9900, currency: "EUR", exchangeRate: 4.9765, mentions: "Neplătitor TVA conform art. 310 din Codul Fiscal", language: "RO",
};

beforeEach(() => clearOblioTokenCache());

describe("Oblio adapter", () => {
  it("authenticates with the login email + API secret, then posts the invoice JSON", async () => {
    const { f, calls } = fakeFetch();
    const p = createOblioProvider({ email: "office@example.com", secret: "s3cret", fetchImpl: f, cif: "35294600" });
    const doc = await p.createInvoice(req);
    expect(doc).toEqual({ providerId: "MCAW-7", series: "MCAW", number: "7", url: "https://www.oblio.eu/doc/x" });

    expect(calls[0].url).toBe("https://www.oblio.eu/api/authorize/token");
    expect(String(calls[0].init.body)).toBe("client_id=office%40example.com&client_secret=s3cret");

    expect(calls[1].url).toBe("https://www.oblio.eu/api/docs/invoice");
    expect((calls[1].init.headers as Record<string, string>).Authorization).toBe("Bearer tok");
    const body = JSON.parse(String(calls[1].init.body));
    expect(body).toMatchObject({
      cif: "35294600", seriesName: "MCAW", currency: "EUR", exchangeRate: 4.9765, issueDate: "2026-12-11",
      idempotencyKey: "cs_live_abc", mentions: req.mentions,
      client: { cif: NO_CNP, name: "Ion Popescu", state: "Ilfov", city: "Snagov", country: "Romania", vatPayer: 0, save: 0 },
      collect: { type: "Card", value: 99 },
    });
    expect(body.products[0]).toMatchObject({ price: 99, currency: "EUR", vatPercentage: 0, quantity: 1, productType: "Serviciu" });

    // then asks the e-Factura (SPV) sending
    expect(calls[2].url).toBe("https://www.oblio.eu/api/docs/einvoice");
  });

  it("B2B: the CUI goes in client.cif with the VAT payer flag", async () => {
    const { f, calls } = fakeFetch();
    const p = createOblioProvider({ email: "e", secret: "s", fetchImpl: f });
    await p.createInvoice({ ...req, buyer: { ...buyer, type: "company", taxId: "35294600", vatPayer: true, regCom: "J40/1/2020" } });
    const body = JSON.parse(String(calls[1].init.body));
    expect(body.client).toMatchObject({ cif: "35294600", vatPayer: 1, rc: "J40/1/2020" });
  });

  it("reuses the token between calls", async () => {
    const { f, calls } = fakeFetch();
    const p = createOblioProvider({ email: "e", secret: "s", fetchImpl: f });
    await p.createInvoice(req);
    await p.createInvoice({ ...req, idempotencyKey: "cs_2" });
    expect(calls.filter((c) => c.url.endsWith("/authorize/token"))).toHaveLength(1);
  });

  it("full storno = invoice referencing the original with refund: 1", async () => {
    const { f, calls } = fakeFetch();
    const p = createOblioProvider({ email: "e", secret: "s", fetchImpl: f, cif: "35294600" });
    await p.createStorno({
      ...req, idempotencyKey: "refund-ch_1-9900", original: { series: "MCAW", number: "7" }, fullAmountCents: 9900,
    });
    const body = JSON.parse(String(calls[1].init.body));
    expect(body).toMatchObject({ cif: "35294600", seriesName: "MCAW", referenceDocument: { type: "Factura", seriesName: "MCAW", number: 7, refund: 1 } });
  });

  it("partial storno is refused (not documented by Oblio) → done by hand", async () => {
    const { f, calls } = fakeFetch();
    const p = createOblioProvider({ email: "e", secret: "s", fetchImpl: f });
    await expect(p.createStorno({ ...req, original: { series: "MCAW", number: "7" }, amountCents: 3000, fullAmountCents: 9900 }))
      .rejects.toThrow(/Partial storno/);
    expect(calls).toHaveLength(0);
  });

  it("an Oblio error answer throws (the row goes to error)", async () => {
    const { f } = fakeFetch({ "/docs/invoice": { status: 400, statusMessage: "Seria nu exista" } });
    const p = createOblioProvider({ email: "e", secret: "s", fetchImpl: f });
    await expect(p.createInvoice(req)).rejects.toThrow(/Seria nu exista/);
  });

  it("an SPV send failure does not undo the invoice", async () => {
    const { f } = fakeFetch({ "/docs/einvoice": { status: 400, statusMessage: "SPV indisponibil" } });
    const p = createOblioProvider({ email: "e", secret: "s", fetchImpl: f });
    await expect(p.createInvoice(req)).resolves.toMatchObject({ number: "7" });
  });

  it("status: reads einvoiceStatus from the list endpoint", async () => {
    const { f, calls } = fakeFetch({ "/docs/invoice/list": { status: 200, data: [{ einvoiceStatus: { text: "Trimisa", code: 1 } }] } });
    const p = createOblioProvider({ email: "e", secret: "s", fetchImpl: f, cif: "35294600" });
    expect(await p.getStatus({ series: "MCAW", number: "7" })).toEqual({ status: "accepted", message: "Trimisa" });
    expect(calls[1].url).toContain("withEinvoiceStatus=1");
  });

  it("maps Oblio e-Factura codes", () => {
    expect([spvStatus(-1), spvStatus(0), spvStatus(1), spvStatus(2), spvStatus(undefined)])
      .toEqual(["issued", "sent_spv", "accepted", "error", "issued"]);
  });
});
