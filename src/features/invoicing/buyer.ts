/**
 * 4.10 — billing data: county list, validation and the invoice buyer.
 * Pure (no I/O), shared by the billing form (browser) and the API (server).
 *
 * R12 §9.2: B2C → no CNP is collected, the invoice carries 13 zeros
 * ("0000000000000"); B2B → the CUI (required). e-Factura wants fixed county
 * codes (ISO 3166-2:RO) and, in București, the sector.
 */
import type { BillingInput, Buyer, BuyerType } from "./types";

/** Placeholder for a person's CNP on e-Factura when none is collected. */
export const NO_CNP = "0000000000000";

/** ISO 3166-2:RO code (without "RO-") → name as printed. */
export const RO_COUNTIES: Record<string, string> = {
  AB: "Alba", AR: "Arad", AG: "Argeș", BC: "Bacău", BH: "Bihor", BN: "Bistrița-Năsăud", BT: "Botoșani",
  BV: "Brașov", BR: "Brăila", B: "București", BZ: "Buzău", CS: "Caraș-Severin", CL: "Călărași", CJ: "Cluj",
  CT: "Constanța", CV: "Covasna", DB: "Dâmbovița", DJ: "Dolj", GL: "Galați", GR: "Giurgiu", GJ: "Gorj",
  HR: "Harghita", HD: "Hunedoara", IL: "Ialomița", IS: "Iași", IF: "Ilfov", MM: "Maramureș", MH: "Mehedinți",
  MS: "Mureș", NT: "Neamț", OT: "Olt", PH: "Prahova", SM: "Satu Mare", SJ: "Sălaj", SB: "Sibiu", SV: "Suceava",
  TR: "Teleorman", TM: "Timiș", TL: "Tulcea", VS: "Vaslui", VL: "Vâlcea", VN: "Vrancea",
};

export const EMPTY_BILLING: BillingInput = {
  buyerType: "person",
  name: "",
  country: "RO",
  county: "",
  city: "",
  sector: "",
  street: "",
  cui: "",
  regCom: "",
  waiveWithdrawal: false,
};

export type BillingField = "buyerType" | "name" | "country" | "county" | "city" | "sector" | "street" | "cui" | "regCom" | "waiveWithdrawal";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** Coerce an untrusted body value into a BillingInput (no validation). */
export function normalizeBilling(raw: unknown): BillingInput {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const buyerType: BuyerType = r.buyerType === "company" ? "company" : "person";
  return {
    buyerType,
    name: str(r.name, 200),
    country: (str(r.country, 2) || "RO").toUpperCase(),
    county: str(r.county, 60),
    city: str(r.city, 100),
    sector: str(r.sector, 1),
    street: str(r.street, 200),
    cui: str(r.cui, 20).replace(/\s/g, "").toUpperCase(),
    regCom: str(r.regCom, 30).toUpperCase(),
    waiveWithdrawal: r.waiveWithdrawal === true,
  };
}

/**
 * Romanian CUI check digit (weights 753217532). Accepts an optional "RO" prefix.
 * Foreign companies are not checked here (EU VAT numbers vary by country).
 */
export function isValidRoCui(cui: string): boolean {
  const digits = cui.toUpperCase().replace(/^RO/, "");
  if (!/^\d{2,10}$/.test(digits)) return false;
  const body = digits.slice(0, -1).padStart(9, "0");
  const w = "753217532";
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += Number(body[i]) * Number(w[i]);
  const check = ((sum * 10) % 11) % 10;
  return check === Number(digits.at(-1));
}

/** Fields that block checkout (empty list = OK). */
export function billingErrors(b: BillingInput): BillingField[] {
  const errs: BillingField[] = [];
  if (b.name.length < 3) errs.push("name");
  if (!/^[A-Z]{2}$/.test(b.country)) errs.push("country");
  if (b.country === "RO") {
    if (!RO_COUNTIES[b.county]) errs.push("county");
    if (b.county === "B" && !/^[1-6]$/.test(b.sector ?? "")) errs.push("sector");
  } else if (b.county.length < 2) errs.push("county");
  if (!(b.country === "RO" && b.county === "B") && b.city.length < 2) errs.push("city");
  if (b.street.length < 3) errs.push("street");
  if (b.buyerType === "company") {
    const cui = b.cui ?? "";
    if (b.country === "RO" ? !isValidRoCui(cui) : cui.length < 4) errs.push("cui");
  } else if (!b.waiveWithdrawal) {
    errs.push("waiveWithdrawal");
  }
  return errs;
}

/** The buyer as printed on the invoice. Call only on input without billingErrors. */
export function toBuyer(b: BillingInput, email: string): Buyer {
  const ro = b.country === "RO";
  const company = b.buyerType === "company";
  const cui = (b.cui ?? "").toUpperCase();
  return {
    type: b.buyerType,
    name: b.name,
    taxId: company ? (ro ? cui.replace(/^RO/, "") : cui) : NO_CNP,
    vatPayer: company && (ro ? cui.startsWith("RO") : true),
    regCom: company ? b.regCom ?? "" : "",
    country: b.country,
    countyName: ro ? RO_COUNTIES[b.county] ?? b.county : b.county,
    countyCode: ro && RO_COUNTIES[b.county] ? `RO-${b.county}` : "",
    // e-Factura: in București the locality is the sector ("SECTOR1"…).
    city: ro && b.county === "B" ? `SECTOR${b.sector}` : b.city,
    street: b.street,
    email,
  };
}
