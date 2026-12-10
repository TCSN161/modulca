/**
 * 5.24 — A. client dossier for package P2 ("fără formalități").
 *
 * P2 collects only what P2 needs (data minimisation, GDPR art. 5 (1) c)):
 * beneficiary name, the site address, cadastral number, land book (optional),
 * county / locality, rural yes/no, outside a protected zone yes/no and the
 * area of the other annexes (≤ 20 m² cumulated). No CNP / ID document /
 * domicile here: those come with P3 (5.31: optional `p3` part, dossier/p3.ts). Site photos come later.
 * Pure: no storage, no React, so the server and the PDF reuse it.
 */
import type { ClientData, SiteData } from "../types";
import { normalizeSiteAnswers, type SiteAnswers } from "../siteChecklist";
import { normalizeSitePlan, type SitePlanInput } from "../sitePlan";
import { normalizeP3Part, type P3DossierPart } from "./p3";

export type YesNo = "yes" | "no" | "";

export interface P2Dossier {
  /** Beneficiary full name (printed in the title block). */
  fullName: string;
  /** Street and number of the site (no locality / county: separate fields). */
  siteAddress: string;
  locality: string;
  county: string;
  cadastralNo: string;
  /** Carte funciară, optional. */
  landBookNo?: string;
  /** Plot in a rural area (art. 299 (2) c)). */
  rural: YesNo;
  /** Plot OUTSIDE any protected zone / monument protection zone. */
  outsideProtected: YesNo;
  /** Built area of the other annexes already on the plot, m² (0 = none). */
  otherAnnexesM2: number | null;
  /** 5.28: R11 §5 site checklist answers, asked only for the sunk low module (siteChecklist.ts). */
  siteChecks?: SiteAnswers;
  /** 5.30: plot outline, existing house and annex position for the site plan (A-00); all optional. */
  sitePlan?: SitePlanInput;
  /** 5.31: what the notification (P3, F-NOT_01) needs beyond P2 — all optional, blank = handwritten (p3.ts). */
  p3?: P3DossierPart;
  /** ISO timestamp of the last save. */
  updatedAt?: string;
}

export const EMPTY_DOSSIER: P2Dossier = {
  fullName: "",
  siteAddress: "",
  locality: "",
  county: "",
  cadastralNo: "",
  landBookNo: "",
  rural: "",
  outsideProtected: "",
  otherAnnexesM2: null,
};

export type DossierField = Exclude<keyof P2Dossier, "updatedAt" | "landBookNo" | "siteChecks" | "sitePlan" | "p3">;
/** Required fields, in form order (land book is optional). */
export const REQUIRED_FIELDS: DossierField[] = [
  "fullName", "siteAddress", "locality", "county", "cadastralNo", "rural", "outsideProtected", "otherAnnexesM2",
];

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const yn = (v: unknown): YesNo => (v === "yes" || v === "no" ? v : "");

/** Clean an untrusted object (localStorage, database, request body) into a dossier. */
export function normalizeDossier(raw: unknown): P2Dossier {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const area = typeof o.otherAnnexesM2 === "number" ? o.otherAnnexesM2 : typeof o.otherAnnexesM2 === "string" && o.otherAnnexesM2.trim() !== "" ? Number(o.otherAnnexesM2.replace(",", ".")) : NaN;
  return {
    fullName: str(o.fullName, 120),
    siteAddress: str(o.siteAddress),
    locality: str(o.locality, 120),
    county: str(o.county, 60),
    cadastralNo: str(o.cadastralNo, 40),
    landBookNo: str(o.landBookNo, 40),
    rural: yn(o.rural),
    outsideProtected: yn(o.outsideProtected),
    otherAnnexesM2: Number.isFinite(area) && area >= 0 && area < 10_000 ? Math.round(area * 100) / 100 : null,
    ...(o.siteChecks && typeof o.siteChecks === "object" ? { siteChecks: normalizeSiteAnswers(o.siteChecks) } : {}),
    ...(normalizeSitePlan(o.sitePlan) ? { sitePlan: normalizeSitePlan(o.sitePlan) } : {}),
    ...(normalizeP3Part(o.p3) ? { p3: normalizeP3Part(o.p3) } : {}),
    ...(typeof o.updatedAt === "string" ? { updatedAt: o.updatedAt } : {}),
  };
}

/** Required fields still empty (empty list = complete). */
export function missingFields(d: P2Dossier): DossierField[] {
  return REQUIRED_FIELDS.filter((f) => {
    const v = d[f];
    return v === null || v === "" || v === undefined;
  });
}

export const isDossierComplete = (d: P2Dossier) => missingFields(d).length === 0;

const tri = (v: YesNo): "yes" | "no" | "unknown" => (v === "" ? "unknown" : v);

/** Full site address for the title block, e.g. "Str. Livezii nr. 12, com. Exemplu, jud. Ilfov". */
export function fullSiteAddress(d: P2Dossier): string {
  const county = d.county ? (/^jud/i.test(d.county) ? d.county : `jud. ${d.county}`) : "";
  return [d.siteAddress, d.locality, county].filter(Boolean).join(", ");
}

/**
 * Dossier → package inputs A (client) and B (site). Questions P2 does not ask
 * (next to a house, PUG, intravilan, metropolitan area) stay "unknown": the
 * compliance sheet prints them "de confirmat" and the client ticks them.
 */
export function dossierToInputs(d: P2Dossier): { client: ClientData; site: SiteData; sitePlan?: SitePlanInput } {
  return {
    client: {
      fullName: d.fullName,
      plotAddress: fullSiteAddress(d),
      locality: d.locality || undefined,
      county: d.county || undefined,
      cadastralNo: d.cadastralNo || undefined,
      landBookNo: d.landBookNo || undefined,
    },
    site: {
      rural: tri(d.rural),
      intravilan: "unknown",
      metropolitanArea: "unknown",
      protectedArea: d.outsideProtected === "yes" ? "no" : d.outsideProtected === "no" ? "yes" : "unknown",
      nextToHouse: "unknown",
      otherAnnexesM2: d.otherAnnexesM2 ?? undefined,
      pugRespected: "unknown",
    },
    ...(d.sitePlan ? { sitePlan: d.sitePlan } : {}),
  };
}
