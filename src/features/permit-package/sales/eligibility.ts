/**
 * 5.24 — can this project be sold as P2 ("fără formalități", art. 299 (2) c))?
 * Pure; used by the API (before checkout and before download) and by the UI.
 * Blocks: no modules, not a P2 height (low / sunk low), > 20 m² cumulated,
 * urban, protected zone, a concrete foundation, a use the law does not name
 * (the same list as the public price), or an incomplete dossier.
 * 5.28: the sunk low module also needs the R11 §5 site checklist answered
 * and passed (siteChecklist.ts); a failed site → recommend the medium module. "Unknown" answers the
 * dossier does not ask (next to a house, PUG) are left for the compliance sheet.
 */
import type { ModuleConfig } from "@/features/design/store";
import { isP2Height, isSunk } from "@/features/design/annex/moduleHeight";
import { usesNeedNotification } from "@/features/annex-calculator/annexDossier";
import { evaluateSiteChecks } from "../siteChecklist";
import { checkArt299 } from "../conformity";
import { applySiteChecks } from "../sitePlan";
import { dossierToInputs, isDossierComplete, type P2Dossier } from "../dossier/types";
import { buildProjectData } from "../projectData";
import type { FoundationVariant, LocalText, PackageInputs } from "../types";

export type P2BlockReason =
  | "no-modules" | "not-low" | "use" | "area" | "urban" | "protected" | "foundation" | "dossier-incomplete"
  | "site-check-incomplete" | "site-check-failed";

/** Reasons the user fixes by filling in the form (shown as a hint, not as a red block). */
export const SOFT_REASONS: P2BlockReason[] = ["dossier-incomplete", "site-check-incomplete"];

export interface P2Eligibility {
  ok: boolean;
  reasons: P2BlockReason[];
}

export interface P2BuildOptions {
  projectId: string;
  projectName?: string;
  foundation?: FoundationVariant;
  /** ISO date; default today. */
  date?: string;
}

/** Project number from the project id, e.g. "MCA-2026-3F9A1C". */
export function projectNoFor(projectId: string, date = new Date().toISOString().slice(0, 10)): string {
  const tail = projectId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 6).toUpperCase() || "000000";
  return `MCA-${date.slice(0, 4)}-${tail}`;
}

/** The package inputs (A client · B site · C project) for P2. */
export function buildP2Inputs(modules: ModuleConfig[], dossier: P2Dossier, o: P2BuildOptions): PackageInputs {
  const { client, site, sitePlan } = dossierToInputs(dossier);
  const date = o.date ?? new Date().toISOString().slice(0, 10);
  const project = buildProjectData(modules, {
    projectNo: projectNoFor(o.projectId, date),
    projectTitle: o.projectName?.trim() || "Anexă gospodărească",
    foundation: o.foundation,
    date,
  });
  return applySiteChecks({ level: "P2", client, site, project, ...(sitePlan ? { sitePlan } : {}) });
}

const FAIL_REASON: Record<string, P2BlockReason> = {
  rural: "urban",
  area: "area",
  height: "not-low",
  "no-foundation": "foundation",
  "not-protected": "protected",
};

export function p2Eligibility(modules: ModuleConfig[], dossier: P2Dossier, foundation?: FoundationVariant): P2Eligibility {
  if (!modules.length) return { ok: false, reasons: ["no-modules"] };
  const inp = buildP2Inputs(modules, dossier, { projectId: "check", foundation });
  const reasons = new Set<P2BlockReason>();
  if (!isP2Height(inp.project.heightVariant)) reasons.add("not-low");
  if (usesNeedNotification(modules)) reasons.add("use");
  for (const item of checkArt299(inp)) {
    const r = FAIL_REASON[item.id];
    if (r && item.status === "fail") reasons.add(r);
  }
  if (!isDossierComplete(dossier)) reasons.add("dossier-incomplete");
  if (isSunk(inp.project.heightVariant)) {
    const site = evaluateSiteChecks(dossier.siteChecks);
    if (site.failed.length) reasons.add("site-check-failed");
    else if (!site.complete) reasons.add("site-check-incomplete");
  }
  return { ok: reasons.size === 0, reasons: [...reasons] };
}

export const BLOCK_UI: Record<P2BlockReason, LocalText> = {
  "no-modules": {
    ro: "Proiectul nu are încă niciun modul. Salvează proiectul și revino.",
    en: "The project has no modules yet. Save the project and come back.",
    nl: "Het project heeft nog geen modules. Sla het project op en kom terug.",
  },
  "not-low": {
    ro: "„Fără formalități” merge doar cu modulul jos sau jos îngropat (cel mult 2,5 m peste teren). Alege unul dintre ele sau dosarul cu notificare.",
    en: "\"No formalities\" works only with the low or low sunk module (at most 2.5 m above ground). Choose one of them or the file with a notification.",
    nl: "\"Zonder formaliteiten\" kan alleen met de lage of lage verzonken module (hoogstens 2,5 m boven het maaiveld). Kies er een of het dossier met melding.",
  },
  use: {
    ro: "Legea nu numește această folosire printre anexele fără formalități (de exemplu saună, birou, atelier). Dosarul potrivit este cel cu notificare.",
    en: "The law does not name this use among the annexes without formalities (for example a sauna, an office or a workshop). The matching file is the one with a notification.",
    nl: "De wet noemt dit gebruik niet bij de bijgebouwen zonder formaliteiten (bijvoorbeeld een sauna, kantoor of werkplaats). Het passende dossier is dat met een melding.",
  },
  area: {
    ro: "Anexa, împreună cu celelalte anexe de pe teren, depășește 20 m². Este nevoie de notificare sau autorizație.",
    en: "Together with the other annexes on the plot, the annex exceeds 20 m². A notification or permit is needed.",
    nl: "Samen met de andere bijgebouwen op het perceel is het bijgebouw groter dan 20 m². Een melding of vergunning is nodig.",
  },
  urban: {
    ro: "„Fără formalități” se aplică doar în mediul rural. În oraș este nevoie de notificare sau autorizație.",
    en: "\"No formalities\" applies only in rural areas. In a town a notification or permit is needed.",
    nl: "\"Zonder formaliteiten\" geldt alleen in landelijk gebied. In een stad is een melding of vergunning nodig.",
  },
  protected: {
    ro: "Terenul este într-o zonă protejată: este nevoie de autorizație de construire.",
    en: "The plot is in a protected zone: a building permit is needed.",
    nl: "Het perceel ligt in een beschermd gebied: een bouwvergunning is nodig.",
  },
  foundation: {
    ro: "O fundație de beton nu se încadrează la „fără formalități”.",
    en: "A concrete foundation does not fit \"no formalities\".",
    nl: "Een betonnen fundering past niet bij \"zonder formaliteiten\".",
  },
  "site-check-incomplete": {
    ro: "Modulul jos îngropat: răspundeți la toate întrebările din verificarea terenului.",
    en: "Low sunk module: answer every question of the site check.",
    nl: "Lage verzonken module: beantwoord alle vragen van de terreincontrole.",
  },
  "site-check-failed": {
    ro: "Terenul nu trece verificarea pentru modulul jos îngropat (apă, infiltrare, dren, inundabilitate sau argilă). Vă recomandăm modulul mediu (3,00 m, cu notificare).",
    en: "The site does not pass the check for the low sunk module (water, infiltration, drain, flooding or clay). We recommend the medium module (3.00 m, with a notification).",
    nl: "Het terrein voldoet niet aan de controle voor de lage verzonken module (water, infiltratie, drain, overstroming of klei). We raden de middelhoge module aan (3,00 m, met een melding).",
  },
  "dossier-incomplete": {
    ro: "Completează și salvează dosarul clientului.",
    en: "Fill in and save the client dossier.",
    nl: "Vul het klantdossier in en sla het op.",
  },
};
