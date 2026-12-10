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

/**
 * Signature rows of the title block per level. 5.31 (P3, art. 295 (4)): the
 * architect with signature rights (TNA) and the structural engineer; the
 * rows stay EMPTY boxes — names, TNA numbers and signatures come only from
 * the designers themselves (the partner's name is never generated).
 */
export const DESIGNER_ROLES: Record<PackageLevel, string[]> = {
  P0: ["Șef proiect", "Proiectat", "Desenat"],
  P1: ["Șef proiect", "Proiectat", "Desenat"],
  P2: ["Șef proiect", "Proiectat", "Desenat"],
  P3: ["Șef proiect arh.", "Proiectat arh.", "Structură (ing.)", "Desenat"],
  P4: ["Șef proiect arh.", "Proiectat arh.", "Structură (ing.)", "Desenat"],
};

/** 5.31: the designers' list on the P3 cover (foaie de capăt): specialty, what the designer brings. */
export const DESIGNERS_LIST_P3: { specialty: string; id: string }[] = [
  { specialty: "Șef de proiect / arhitectură — arhitect cu drept de semnătură", id: "Nr. TNA" },
  { specialty: "Structură — inginer constructor", id: "Atestat / legitimație" },
  { specialty: "Instalații electrice — electrician autorizat ANRE (la execuție)", id: "Nr. autorizație ANRE" },
];

/** 5.32: the P4 (D.T.A.C.) designers and checkers: architect (TNA), engineers per specialty, checkers where required. */
export const DESIGNERS_LIST_P4: { specialty: string; id: string }[] = [
  { specialty: "Șef de proiect / arhitectură — arhitect cu drept de semnătură", id: "Nr. TNA" },
  { specialty: "Rezistență și stabilitate — inginer constructor", id: "Atestat / legitimație" },
  { specialty: "Instalații electrice — inginer de instalații", id: "Atestat / aut. ANRE" },
  { specialty: "Studiu geotehnic — inginer geotehnician", id: "Atestat" },
  { specialty: "Verificator de proiecte atestat (cerința A1, după caz)", id: "Nr. certificat MDLPA" },
  { specialty: "Verificator Af — documentația geotehnică", id: "Nr. certificat MDLPA" },
];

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
  const roles = DESIGNER_ROLES[inp.level];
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
      : inp.level === "P4"
        ? "Se semnează de arhitect (TNA), de inginerii pe specialități și, după caz, de verificatori (D.T.A.C.)."
        : "Se semnează de arhitect cu drept de semnătură (TNA) și de inginer (art. 295 alin. 4).",
    draft: DRAFT_STAMP_RO,
  };
}
