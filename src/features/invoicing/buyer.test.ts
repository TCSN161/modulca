import { describe, expect, it } from "vitest";
import { billingErrors, EMPTY_BILLING, isValidRoCui, normalizeBilling, NO_CNP, toBuyer } from "./buyer";
import { parseBnrXml, toRonCents } from "./bnr";
import { canInvoiceLive, getInvoiceProvider, invoiceSeries, isInvoicingEnabled } from "./config";

describe("billing data", () => {
  it("validates Romanian CUIs by check digit", () => {
    expect(isValidRoCui("35294600")).toBe(true);
    expect(isValidRoCui("RO35294600")).toBe(true);
    expect(isValidRoCui("35294601")).toBe(false);
    expect(isValidRoCui("abc")).toBe(false);
  });

  it("a person needs name, county, city, street and the withdrawal tick — no CNP", () => {
    expect(billingErrors(EMPTY_BILLING).sort()).toEqual(["city", "county", "name", "street", "waiveWithdrawal"]);
    const ok = normalizeBilling({ buyerType: "person", name: "Ion Popescu", county: "IF", city: "Snagov", street: "Str. Lacului 3", waiveWithdrawal: true });
    expect(billingErrors(ok)).toEqual([]);
    expect(toBuyer(ok, "a@b.ro").taxId).toBe(NO_CNP);
  });

  it("a company needs a valid CUI, no withdrawal tick", () => {
    const c = normalizeBilling({ buyerType: "company", name: "Firma SRL", county: "CJ", city: "Cluj-Napoca", street: "Str. X 1", cui: "ro 35294601" });
    expect(billingErrors(c)).toEqual(["cui"]);
    const fixed = { ...c, cui: "35294600" };
    expect(billingErrors(fixed)).toEqual([]);
    expect(toBuyer(fixed, "")).toMatchObject({ taxId: "35294600", vatPayer: false, countyName: "Cluj" });
  });

  it("București needs the sector, which becomes the locality", () => {
    const b = normalizeBilling({ name: "Ana Ionescu", county: "B", street: "Str. Y 2", waiveWithdrawal: true });
    expect(billingErrors(b)).toEqual(["sector"]);
    expect(toBuyer({ ...b, sector: "3" }, "").city).toBe("SECTOR3");
  });

  it("abroad: free-text region, no county code", () => {
    const b = normalizeBilling({ name: "Jan de Vries", country: "nl", county: "Utrecht", city: "Utrecht", street: "Oudegracht 1", waiveWithdrawal: true });
    expect(billingErrors(b)).toEqual([]);
    expect(toBuyer(b, "")).toMatchObject({ country: "NL", countyCode: "", countyName: "Utrecht" });
  });

  it("ignores junk in the body", () => {
    expect(normalizeBilling("x")).toMatchObject({ buyerType: "person", country: "RO", name: "" });
    expect(normalizeBilling({ waiveWithdrawal: "yes" }).waiveWithdrawal).toBe(false);
  });
});

describe("BNR rate", () => {
  const xml = `<DataSet><Body><Cube date="2026-12-11"><Rate currency="EUR">4.9765</Rate><Rate currency="HUF" multiplier="100">1.2500</Rate></Cube></Body></DataSet>`;
  it("parses EUR and multiplier currencies", () => {
    expect(parseBnrXml(xml)).toEqual({ rate: 4.9765, date: "2026-12-11" });
    expect(parseBnrXml(xml, "HUF")?.rate).toBeCloseTo(0.0125);
    expect(parseBnrXml(xml, "USD")).toBeNull();
  });
  it("RON total in bani", () => {
    expect(toRonCents(9900, 4.9765)).toBe(49267);
  });
});

describe("invoicing config", () => {
  const oblio = { INVOICING_ENABLED: "1", INVOICING_PROVIDER: "oblio", OBLIO_EMAIL: "e", OBLIO_API_SECRET: "s", INVOICE_SERIES: "MCAW" };

  it("is off by default", () => {
    expect(isInvoicingEnabled({})).toBe(false);
    expect(getInvoiceProvider(true, {})).toBeNull();
    expect(canInvoiceLive({})).toBe(false);
  });

  it("TEST-mode orders always use the mock, even with Oblio configured", () => {
    expect(getInvoiceProvider(false, oblio)?.name).toBe("mock");
    expect(invoiceSeries(oblio, false)).toBe("MCAW");
  });

  it("live + oblio configured → Oblio; a missing variable disables it", () => {
    expect(getInvoiceProvider(true, oblio)?.name).toBe("oblio");
    expect(canInvoiceLive(oblio)).toBe(true);
    const { OBLIO_API_SECRET: _s, ...noSecret } = oblio;
    void _s;
    expect(getInvoiceProvider(true, noSecret)).toBeNull();
    expect(canInvoiceLive(noSecret)).toBe(false);
    expect(canInvoiceLive({ INVOICING_ENABLED: "1" })).toBe(false); // mock never unlocks live payments
  });
});
