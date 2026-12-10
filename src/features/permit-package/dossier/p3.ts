/**
 * 5.31 — the P3 (notification) part of the client dossier: what F-NOT_01
 * §2–§3 asks beyond P2 (R3b §8). Data minimisation (GDPR art. 5 (1) c)):
 * every personal field is OPTIONAL; left empty, the form prints a dotted
 * blank that the beneficiary fills in by hand. Nothing here is required to
 * generate the documents. Kept with the dossier (projects.client_dossier,
 * RLS = own projects only, or localStorage in demo mode) like P2.
 * The land-book extract is a placeholder only: no upload yet (P3 not on sale).
 * Pure: no storage, no React.
 */
import type { YesNo } from "./types";

export interface P3DossierPart {
  /** Personal numeric code, 13 digits (printed on F-NOT_01 §2). */
  cnp?: string;
  /** "seria XX nr. 123456, eliberat de …, la data …" (free text; the form composes it from the fields below). */
  idDocument?: string;
  /** 5.31b: ID document as fields (F-NOT_01 §2): type, series, number, issuer, issue date (ISO). */
  idType?: IdType;
  idSeries?: string;
  idNumber?: string;
  idIssuedBy?: string;
  idIssuedOn?: string;
  /** Domicile as on the ID card. */
  domicile?: string;
  phone?: string;
  email?: string;
  /** Owner of the plot or the owner's proxy (F-NOT_01 §2 checkbox). */
  ownerRole?: "owner" | "proxy";
  /** Plot inside the built-up area (intravilan), from the land book / urbanism certificate. */
  intravilan?: YesNo;
  /** Rural locality inside a metropolitan zone (excludes P3, art. 294 (2) a) (i)). */
  metropolitan?: YesNo;
  /** Plot area from the land book, m² (F-NOT_01 §3 "Suprafață"). */
  plotAreaM2?: number;
  /** PUG / UTR reference if the client knows it. */
  utr?: string;
  /** Land-book extract (≤ 30 days old): placeholder — date the client says they obtained it. */
  landBookExtractDate?: string;
}

export type IdType = "ci" | "passport";
const ID_TYPE_RO: Record<IdType, string> = { ci: "carte de identitate", passport: "pașaport" };

/** "carte de identitate seria XX nr. 123456, eliberată de …, la data 01.01.2020" — only the parts given. */
export function idDocumentRo(p: P3DossierPart | undefined): string | undefined {
  if (!p) return undefined;
  if (p.idDocument) return p.idDocument;
  const date = p.idIssuedOn ? p.idIssuedOn.split("-").reverse().join(".") : "";
  const parts = [
    p.idType ? ID_TYPE_RO[p.idType] : "",
    p.idSeries ? `seria ${p.idSeries}` : "",
    p.idNumber ? `nr. ${p.idNumber}` : "",
  ].filter(Boolean).join(" ");
  const tail = [p.idIssuedBy ? `eliberat(ă) de ${p.idIssuedBy}` : "", date ? `la data ${date}` : ""].filter(Boolean).join(", ");
  const out = [parts, tail].filter(Boolean).join(", ");
  return out || undefined;
}

/** The personal fields of the P3 part (cleared together by "Șterge datele personale"). */
export const P3_PERSONAL_KEYS = ["cnp", "idDocument", "idType", "idSeries", "idNumber", "idIssuedBy", "idIssuedOn", "domicile", "phone", "email"] as const;

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const yn = (v: unknown): YesNo => (v === "yes" || v === "no" ? v : "");

/** CNP check digit (constant 279146358279); true for a well-formed 13-digit CNP. */
export function isValidCnp(cnp: string): boolean {
  if (!/^[1-9]\d{12}$/.test(cnp)) return false;
  const k = "279146358279";
  const sum = [...k].reduce((acc, c, i) => acc + Number(c) * Number(cnp[i]), 0);
  const check = sum % 11 === 10 ? 1 : sum % 11;
  return check === Number(cnp[12]);
}

/** Clean an untrusted object into the P3 part; empty fields are dropped (nothing stored that was not given). */
export function normalizeP3Part(raw: unknown): P3DossierPart | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const o = raw as Record<string, unknown>;
  const cnp = str(o.cnp, 13).replace(/\D/g, "");
  const area = typeof o.plotAreaM2 === "number" ? o.plotAreaM2 : Number(str(o.plotAreaM2, 12).replace(",", "."));
  const date = str(o.landBookExtractDate, 10);
  const out: P3DossierPart = {
    ...(cnp ? { cnp } : {}),
    ...(str(o.idDocument, 160) ? { idDocument: str(o.idDocument, 160) } : {}),
    ...(o.idType === "ci" || o.idType === "passport" ? { idType: o.idType } : {}),
    ...(str(o.idSeries, 4) ? { idSeries: str(o.idSeries, 4).toUpperCase() } : {}),
    ...(str(o.idNumber, 12) ? { idNumber: str(o.idNumber, 12) } : {}),
    ...(str(o.idIssuedBy, 80) ? { idIssuedBy: str(o.idIssuedBy, 80) } : {}),
    ...(/^\d{4}-\d{2}-\d{2}$/.test(str(o.idIssuedOn, 10)) ? { idIssuedOn: str(o.idIssuedOn, 10) } : {}),
    ...(str(o.domicile) ? { domicile: str(o.domicile) } : {}),
    ...(str(o.phone, 30) ? { phone: str(o.phone, 30) } : {}),
    ...(str(o.email, 120) ? { email: str(o.email, 120) } : {}),
    ...(o.ownerRole === "owner" || o.ownerRole === "proxy" ? { ownerRole: o.ownerRole } : {}),
    ...(yn(o.intravilan) ? { intravilan: yn(o.intravilan) } : {}),
    ...(yn(o.metropolitan) ? { metropolitan: yn(o.metropolitan) } : {}),
    ...(Number.isFinite(area) && area > 0 && area < 1_000_000 ? { plotAreaM2: Math.round(area * 100) / 100 } : {}),
    ...(str(o.utr, 80) ? { utr: str(o.utr, 80) } : {}),
    ...(/^\d{4}-\d{2}-\d{2}$/.test(date) ? { landBookExtractDate: date } : {}),
  };
  return Object.keys(out).length ? out : undefined;
}

/** Problems the form shows (not blocking: an empty field is printed blank). */
export function p3Warnings(p: P3DossierPart | undefined): ("cnp-invalid" | "metropolitan" | "extravilan")[] {
  const w: ("cnp-invalid" | "metropolitan" | "extravilan")[] = [];
  if (p?.cnp && !isValidCnp(p.cnp)) w.push("cnp-invalid");
  if (p?.metropolitan === "yes") w.push("metropolitan");
  if (p?.intravilan === "no") w.push("extravilan");
  return w;
}
