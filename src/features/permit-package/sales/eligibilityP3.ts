/**
 * 5.35 — can this project be sold as P3 ("anexă prin notificare", art. 294 (2) a) (i))?
 * Pure; used by the API (before checkout) and by the UI, like p2Eligibility.
 * Blocks: no modules, the project still fits P2 (sell P2, not P3), > 50 m²
 * cumulated, urban / extravilan, protected zone, rural locality of a
 * metropolitan zone (those three are P4), an incomplete dossier, or the two
 * P3 site answers (intravilan, metropolitan zone) not given. The personal P3
 * fields (CNP, ID…) are never required: left blank they are printed as a
 * dotted line the beneficiary fills in by hand (data minimisation, 5.31).
 */
import type { ModuleConfig } from "@/features/design/store";
import { buildP3Inputs, levelFor, levelForSite, p3Eligibility, type GeneratedLevel } from "../levels";
import { usesNeedNotification } from "@/features/annex-calculator/annexDossier";
import { isDossierComplete, type P2Dossier } from "../dossier/types";
import { P3_PERSONAL_KEYS } from "../dossier/p3";
import type { LocalText, PackageInputs } from "../types";
import { buildP2Inputs, projectNoFor } from "./eligibility";

export type P3SaleBlockReason =
  | "no-modules" | "fits-p2" | "area" | "urban" | "protected" | "metropolitan"
  | "dossier-incomplete" | "p3-site-incomplete";

/** Reasons the user fixes by filling in the form (hint, not a red block). */
export const P3_SOFT_REASONS: P3SaleBlockReason[] = ["dossier-incomplete", "p3-site-incomplete"];

export interface P3SaleEligibility {
  ok: boolean;
  reasons: P3SaleBlockReason[];
}

/** The P3 package inputs for the PDF (same project number rule as P2). */
export function buildP3SaleInputs(
  modules: ModuleConfig[],
  dossier: P2Dossier,
  o: { projectId: string; projectName?: string; date?: string },
): PackageInputs {
  const date = o.date ?? new Date().toISOString().slice(0, 10);
  return buildP3Inputs(modules, dossier, {
    projectNo: projectNoFor(o.projectId, date),
    projectTitle: o.projectName?.trim() || "Anexă gospodărească",
    date,
  });
}

/** Does the project need P3 (not P2, not P4)? The same switch as the page title (levels.ts). */
export function fitsP2(modules: ModuleConfig[], dossier: P2Dossier): boolean {
  const { project, site } = buildP2Inputs(modules, dossier, { projectId: "check" });
  return levelFor(project, site.otherAnnexesM2 ?? 0) === "P2" && !usesNeedNotification(modules);
}

export function p3SaleEligibility(modules: ModuleConfig[], dossier: P2Dossier): P3SaleEligibility {
  if (!modules.length) return { ok: false, reasons: ["no-modules"] };
  const reasons = new Set<P3SaleBlockReason>();
  if (fitsP2(modules, dossier)) reasons.add("fits-p2");
  const inp = buildP3SaleInputs(modules, dossier, { projectId: "check", date: "2026-01-01" });
  for (const r of p3Eligibility(inp).reasons) if (r !== "fits-p2" && r !== "no-modules") reasons.add(r);
  if (!isDossierComplete(dossier)) reasons.add("dossier-incomplete");
  if (!dossier.p3?.intravilan || !dossier.p3?.metropolitan) reasons.add("p3-site-incomplete");
  return { ok: reasons.size === 0, reasons: [...reasons] };
}

/**
 * The P3 part without the personal fields: what the browser sends to the
 * quote / checkout API (the server needs only the site answers).
 */
export function withoutPersonalP3(d: P2Dossier): P2Dossier {
  if (!d.p3) return { ...d, p3: undefined };
  const p3 = { ...d.p3 } as Record<string, unknown>;
  for (const k of P3_PERSONAL_KEYS) delete p3[k];
  return { ...d, p3: Object.keys(p3).length ? (p3 as P2Dossier["p3"]) : undefined };
}

export const P3_BLOCK_UI: Record<P3SaleBlockReason, LocalText> = {
  "no-modules": {
    ro: "Proiectul nu are încă niciun modul. Salvează proiectul și revino.",
    en: "The project has no modules yet. Save the project and come back.",
    nl: "Het project heeft nog geen modules. Sla het project op en kom terug.",
  },
  "fits-p2": {
    ro: "Proiectul se încadrează la „fără formalități”: nu ai nevoie de notificare.",
    en: "The project fits \"no formalities\": you do not need a notification.",
    nl: "Het project past bij \"zonder formaliteiten\": je hebt geen melding nodig.",
  },
  area: {
    ro: "Anexele de pe teren depășesc 50 m² cumulat: este nevoie de autorizație de construire.",
    en: "The annexes on the plot exceed 50 m² in total: a building permit is needed.",
    nl: "De bijgebouwen op het perceel zijn samen groter dan 50 m²: een bouwvergunning is nodig.",
  },
  urban: {
    ro: "Notificarea se aplică doar în intravilanul rural. În oraș sau în extravilan este nevoie de autorizație.",
    en: "The notification applies only inside a rural built-up area. In a town or outside the built-up area a permit is needed.",
    nl: "De melding geldt alleen binnen de bebouwde kom op het platteland. In een stad of buiten de bebouwde kom is een vergunning nodig.",
  },
  protected: {
    ro: "Terenul este într-o zonă protejată: este nevoie de autorizație de construire.",
    en: "The plot is in a protected zone: a building permit is needed.",
    nl: "Het perceel ligt in een beschermd gebied: een bouwvergunning is nodig.",
  },
  metropolitan: {
    ro: "Localitate rurală dintr-o zonă metropolitană: notificarea nu se aplică, este nevoie de autorizație.",
    en: "Rural locality inside a metropolitan zone: the notification does not apply, a permit is needed.",
    nl: "Landelijke plaats in een metropolitane zone: de melding geldt niet, een vergunning is nodig.",
  },
  "dossier-incomplete": {
    ro: "Completează și salvează dosarul clientului.",
    en: "Fill in and save the client dossier.",
    nl: "Vul het klantdossier in en sla het op.",
  },
  "p3-site-incomplete": {
    ro: "Răspunde în dosar la cele două întrebări pentru notificare: teren în intravilan? localitate dintr-o zonă metropolitană?",
    en: "Answer the two notification questions in the dossier: plot inside the built-up area? locality in a metropolitan zone?",
    nl: "Beantwoord in het dossier de twee vragen voor de melding: perceel binnen de bebouwde kom? plaats in een metropolitane zone?",
  },
};

/**
 * The level the package page shows (P2 / P3 / P4), from the same route logic
 * as the generator (levels.ts levelForSite). Shared by the page and the server.
 */
export function packageLevel(modules: ModuleConfig[], dossier: P2Dossier): GeneratedLevel {
  if (!modules.length) return "P2";
  const { project, site } = buildP2Inputs(modules, dossier, { projectId: "level" });
  const level = levelForSite(project, site);
  // a low sauna, office or workshop: the height allows no formalities, the use does not
  return level === "P2" && usesNeedNotification(modules) ? "P3" : level;
}
