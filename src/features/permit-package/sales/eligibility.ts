/**
 * 5.24 — can this project be sold as P2 ("fără formalități", art. 299 (2) c))?
 * Pure; used by the API (before checkout and before download) and by the UI.
 * Blocks: no modules, not the low module, > 20 m² cumulated, urban, protected
 * zone, a concrete foundation, or an incomplete dossier. "Unknown" answers the
 * dossier does not ask (next to a house, PUG) are left for the compliance sheet.
 */
import type { ModuleConfig } from "@/features/design/store";
import { checkArt299 } from "../conformity";
import { dossierToInputs, isDossierComplete, type P2Dossier } from "../dossier/types";
import { buildProjectData } from "../projectData";
import type { FoundationVariant, LocalText, PackageInputs } from "../types";

export type P2BlockReason = "no-modules" | "not-low" | "area" | "urban" | "protected" | "foundation" | "dossier-incomplete";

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
  const { client, site } = dossierToInputs(dossier);
  const date = o.date ?? new Date().toISOString().slice(0, 10);
  const project = buildProjectData(modules, {
    projectNo: projectNoFor(o.projectId, date),
    projectTitle: o.projectName?.trim() || "Anexă gospodărească",
    foundation: o.foundation,
    date,
  });
  return { level: "P2", client, site, project };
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
  if (inp.project.heightVariant !== "low") reasons.add("not-low");
  for (const item of checkArt299(inp)) {
    const r = FAIL_REASON[item.id];
    if (r && item.status === "fail") reasons.add(r);
  }
  if (!isDossierComplete(dossier)) reasons.add("dossier-incomplete");
  return { ok: reasons.size === 0, reasons: [...reasons] };
}

export const BLOCK_UI: Record<P2BlockReason, LocalText> = {
  "no-modules": {
    ro: "Proiectul nu are încă niciun modul. Salvează proiectul și revino.",
    en: "The project has no modules yet. Save the project and come back.",
    nl: "Het project heeft nog geen modules. Sla het project op en kom terug.",
  },
  "not-low": {
    ro: "Pachetul P2 este doar pentru modulul jos (cel mult 2,5 m înălțime). Alege modulul jos sau un pachet de notificare (P3).",
    en: "Package P2 is only for the low module (at most 2.5 m high). Choose the low module or a notification package (P3).",
    nl: "Pakket P2 is alleen voor de lage module (hoogstens 2,5 m). Kies de lage module of een meldingspakket (P3).",
  },
  area: {
    ro: "Anexa, împreună cu celelalte anexe de pe teren, depășește 20 m². Este nevoie de notificare (P3) sau autorizație (P4).",
    en: "Together with the other annexes on the plot, the annex exceeds 20 m². A notification (P3) or permit (P4) is needed.",
    nl: "Samen met de andere bijgebouwen op het perceel is het bijgebouw groter dan 20 m². Een melding (P3) of vergunning (P4) is nodig.",
  },
  urban: {
    ro: "„Fără formalități” se aplică doar în mediul rural. În oraș este nevoie de notificare sau autorizație.",
    en: "\"No formalities\" applies only in rural areas. In a town a notification or permit is needed.",
    nl: "\"Zonder formaliteiten\" geldt alleen in landelijk gebied. In een stad is een melding of vergunning nodig.",
  },
  protected: {
    ro: "Terenul este într-o zonă protejată: este nevoie de autorizație de construire (P4).",
    en: "The plot is in a protected zone: a building permit (P4) is needed.",
    nl: "Het perceel ligt in een beschermd gebied: een bouwvergunning (P4) is nodig.",
  },
  foundation: {
    ro: "O fundație de beton nu se încadrează la „fără formalități”.",
    en: "A concrete foundation does not fit \"no formalities\".",
    nl: "Een betonnen fundering past niet bij \"zonder formaliteiten\".",
  },
  "dossier-incomplete": {
    ro: "Completează și salvează dosarul clientului.",
    en: "Fill in and save the client dossier.",
    nl: "Vul het klantdossier in en sla het op.",
  },
};
