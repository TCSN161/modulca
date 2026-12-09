/**
 * Title block (cartuș) F_01, Order 975/2026 (R3b §5, informative model):
 * designer firm and registration no.; document and drawing titles; project
 * no., drawing no., phase, scale, date; beneficiary; names, roles,
 * signatures; checker / expert, requirement, report reference.
 *
 * P1/P2: the law asks for no designer signature (art. 299), so the designer
 * rows stay empty; the TNA field is there, blank, ready for P3/P4.
 */
import type { PackageInputs, PackageLevel, SheetInfo } from "./types";
import { roDate } from "./projectData";

/** Firm that produces the documentation (not a signing designer in P2). */
export const FIRM = { name: "MCA SRL — ModulCA", regNo: "" };

export const DRAFT_STAMP_RO = "CIORNĂ — DE VERIFICAT DE ARHITECT";

export const PHASE_RO: Record<PackageLevel, string> = {
  P0: "Concept",
  P1: "D.E. — fără formalități (art. 299)",
  P2: "D.E. — fără formalități (art. 299)",
  P3: "P.Th. simplificat — notificare",
  P4: "D.T.A.C.",
};

export interface SignatureRow {
  /** Role, Romanian ("Șef proiect", "Proiectat", "Desenat", "Verificat"). */
  role: string;
  name: string;
  /** Architect licence (Tabloul Național al Arhitecților) — P3+. */
  tna: string;
}

export interface TitleBlockFields {
  firm: string;
  firmRegNo: string;
  beneficiary: string;
  projectTitle: string;
  address: string;
  projectNo: string;
  phase: string;
  sheetTitle: string;
  sheetNo: string;
  /** "2 / 5" */
  sheetOf: string;
  scale: string;
  format: string;
  date: string;
  signatures: SignatureRow[];
  checker: { name: string; requirement: string; reportRef: string };
  /** Shown when designer rows are intentionally empty (P1/P2). */
  signatureNote: string;
  draft: string;
}

export function titleBlockFields(
  inp: Pick<PackageInputs, "level" | "client" | "project">,
  sheet: SheetInfo,
  index: number,
  total: number,
): TitleBlockFields {
  const noFormalities = inp.level === "P1" || inp.level === "P2";
  const roles = ["Șef proiect", "Proiectat", "Desenat"];
  return {
    firm: FIRM.name,
    firmRegNo: FIRM.regNo,
    beneficiary: inp.client.fullName,
    projectTitle: inp.project.projectTitle,
    // 5.24: the cadastral number goes with the site (amplasament) when the dossier gives it.
    address: inp.client.cadastralNo ? `${inp.client.plotAddress}, nr. cad. ${inp.client.cadastralNo}` : inp.client.plotAddress,
    projectNo: inp.project.projectNo,
    phase: PHASE_RO[inp.level],
    sheetTitle: sheet.titleRo,
    sheetNo: sheet.number,
    sheetOf: `${index + 1} / ${total}`,
    scale: sheet.scale,
    format: sheet.format,
    date: roDate(inp.project.date),
    // Names and signatures always come from the designers themselves.
    signatures: roles.map((role) => ({ role, name: "", tna: "" })),
    checker: { name: "", requirement: "", reportRef: "" },
    signatureNote: noFormalities
      ? "Semnătura proiectantului nu este cerută (CATUC art. 299)."
      : "Se semnează de arhitect cu drept de semnătură (TNA) și de inginer (art. 295 alin. 4).",
    draft: DRAFT_STAMP_RO,
  };
}
