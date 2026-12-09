/**
 * Document list per package level, as data (spec §2 matrix). Titles are the
 * Romanian legal names first; en / nl for the UI. `status: "ready"` marks
 * the templates this module generates today (5.21 + 5.22 written parts); the rest are planned (§3).
 */
import type { FoundationVariant, PackageDocument, PackageLevel } from "./types";

const P12: PackageLevel[] = ["P1", "P2"];
const P2UP: PackageLevel[] = ["P2", "P3", "P4"];
const P1UP: PackageLevel[] = ["P1", "P2", "P3", "P4"];
const P3UP: PackageLevel[] = ["P3", "P4"];

export const PACKAGE_DOCUMENTS: PackageDocument[] = [
  // ── P0 concept ──
  { id: "concept-plan", kind: "drawn", levels: ["P0"], signer: "none", status: "ready", scale: "1:50",
    title: { ro: "Plan indicativ cu mobilier", en: "Indicative furnished plan", nl: "Indicatieve plattegrond met meubels" } },
  { id: "concept-sheet", kind: "written", levels: ["P0"], signer: "none", status: "ready",
    title: { ro: "Fișă tehnică și cost estimat", en: "Data sheet and cost estimate", nl: "Technische fiche en kostenraming" } },

  // ── Written parts, P1/P2 (and kept as a core for P3/P4) ──
  { id: "borderou", kind: "written", levels: P1UP, signer: "none", status: "ready",
    title: { ro: "Borderou (lista pieselor)", en: "Document list (borderou)", nl: "Stukkenlijst (borderou)" } },
  // 5.27 (architect feedback A10, A11): presentation pages right after the borderou.
  { id: "images", kind: "written", levels: P12, signer: "none", status: "ready",
    title: { ro: "Imagini (axonometrii, randare)", en: "Images (axonometric views, render)", nl: "Beelden (axonometrieën, render)" } },
  { id: "cost-estimate", kind: "written", levels: P12, signer: "none", status: "ready",
    title: { ro: "Cost estimativ (orientativ)", en: "Estimated cost (indicative)", nl: "Kostenraming (indicatief)" } },
  { id: "memoriu-p2", kind: "written", levels: P12, signer: "none", status: "ready",
    title: { ro: "Memoriu tehnic simplificat", en: "Simplified technical report", nl: "Vereenvoudigde technische nota" } },
  { id: "fisa-art299", kind: "written", levels: P12, signer: "client", status: "ready",
    title: { ro: "Fișa de conformitate art. 299", en: "Art. 299 compliance sheet", nl: "Conformiteitsfiche art. 299" } },
  { id: "materials-dop", kind: "written", levels: P1UP, signer: "none", status: "ready",
    title: { ro: "Listă de materiale și declarații de performanță", en: "Bill of materials and declarations of performance", nl: "Materiaallijst en prestatieverklaringen" } },
  { id: "assembly", kind: "written", levels: P1UP, signer: "none", status: "ready",
    title: { ro: "Instrucțiuni de montaj", en: "Assembly instructions", nl: "Montage-instructies" } },
  { id: "operation", kind: "written", levels: P1UP, signer: "none", status: "ready",
    title: { ro: "Instrucțiuni de exploatare și întreținere", en: "Operation and maintenance instructions", nl: "Gebruiks- en onderhoudsinstructies" } },
  { id: "pv-receptie", kind: "written", levels: P12, signer: "client", status: "ready",
    title: { ro: "Model proces-verbal de recepție la terminarea lucrărilor", en: "Completion acceptance report (template)", nl: "Model proces-verbaal van oplevering" } },
  { id: "carte-tehnica", kind: "written", levels: P1UP, signer: "none", status: "ready",
    title: { ro: "Cartea tehnică a construcției", en: "Building technical book", nl: "Technisch dossier van het bouwwerk" } },
  { id: "rnc-guide", kind: "written", levels: P12, signer: "none", status: "ready",
    title: { ro: "Ghid: înscrierea în Registrul Național al Construcțiilor", en: "Guide: National Construction Register entry", nl: "Gids: inschrijving in het nationale bouwregister" } },
  { id: "cerere-art295-9", kind: "written", levels: ["P2"], signer: "client", status: "ready", foundation: "screw-piles",
    title: { ro: "Cerere de încadrare a lucrărilor (art. 295 alin. 9)", en: "Request for works classification (art. 295 (9))", nl: "Verzoek om indeling van de werken (art. 295 lid 9)" } },

  // ── Drawn parts (title block on each sheet) ──
  { id: "site-plan", kind: "drawn", levels: P2UP, signer: "none", status: "planned", scale: "1:200",
    title: { ro: "Plan de situație", en: "Site plan", nl: "Situatieplan" } },
  { id: "floor-plan", kind: "drawn", levels: P2UP, signer: "none", status: "ready", scale: "1:50",
    title: { ro: "Plan parter", en: "Ground floor plan", nl: "Plattegrond begane grond" } },
  { id: "foundation-plan", kind: "drawn", levels: P2UP, signer: "none", status: "ready", scale: "1:50",
    title: { ro: "Plan fundare", en: "Foundation plan", nl: "Funderingsplan" } },
  { id: "section", kind: "drawn", levels: P2UP, signer: "none", status: "ready", scale: "1:50",
    title: { ro: "Secțiune transversală", en: "Cross section", nl: "Doorsnede" } },
  { id: "elevations", kind: "drawn", levels: P2UP, signer: "none", status: "ready", scale: "1:50",
    title: { ro: "Fațade", en: "Elevations", nl: "Gevels" } },
  { id: "roof-plan", kind: "drawn", levels: P2UP, signer: "none", status: "ready", scale: "1:50",
    title: { ro: "Plan acoperiș", en: "Roof plan", nl: "Dakplan" } },
  { id: "details", kind: "drawn", levels: P2UP, signer: "none", status: "planned", scale: "1:10",
    title: { ro: "Detalii de execuție", en: "Construction details", nl: "Uitvoeringsdetails" } },
  { id: "electrical", kind: "drawn", levels: P2UP, signer: "none", status: "planned", scale: "1:50",
    title: { ro: "Schemă electrică", en: "Electrical scheme", nl: "Elektrisch schema" } },

  // ── P3 notification ──
  { id: "f-not-01", kind: "form", levels: ["P3"], signer: "client", status: "planned",
    title: { ro: "Formular F-NOT_01 (notificare)", en: "Form F-NOT_01 (notification)", nl: "Formulier F-NOT_01 (melding)" } },
  { id: "memoriu-sinteza", kind: "written", levels: P3UP, signer: "designers", status: "planned",
    title: { ro: "Memoriu-sinteză arhitectură", en: "Architecture summary report", nl: "Samenvattende nota architectuur" } },
  { id: "memoriu-structura", kind: "written", levels: P3UP, signer: "designers", status: "planned",
    title: { ro: "Memoriu structură", en: "Structural report", nl: "Nota constructie" } },

  // ── P4 building permit ──
  { id: "f-cu-04", kind: "form", levels: ["P4"], signer: "client", status: "planned",
    title: { ro: "Cerere certificat de urbanism (F_CU_04)", en: "Urbanism certificate request (F_CU_04)", nl: "Aanvraag stedenbouwkundig certificaat (F_CU_04)" } },
  { id: "f-a-01", kind: "form", levels: ["P4"], signer: "client", status: "planned",
    title: { ro: "Cerere autorizație de construire (F_A_01)", en: "Building permit request (F_A_01)", nl: "Aanvraag bouwvergunning (F_A_01)" } },
];

/**
 * Documents of one package. Variant-specific documents (the art. 295 (9)
 * request) appear only for their foundation variant.
 */
export function documentsFor(level: PackageLevel, foundation?: FoundationVariant): PackageDocument[] {
  return PACKAGE_DOCUMENTS.filter(
    (d) => d.levels.includes(level) && (!d.foundation || d.foundation === foundation),
  );
}

/** Who must sign the package at all (spec §2: P2 = client only; P3+ = designers). */
export function signersFor(level: PackageLevel): Set<PackageDocument["signer"]> {
  const s = new Set(documentsFor(level).map((d) => d.signer));
  if (level === "P3" || level === "P4") s.add("designers");
  s.delete("none");
  return s;
}

/** Does this foundation variant fit the level? (spec §1, Costin 8 Dec) */
export function foundationFits(level: PackageLevel, f: FoundationVariant): "yes" | "ask-town-hall" | "no" {
  if (level === "P0") return "yes";
  if (level === "P1" || level === "P2") {
    if (f === "pads") return "yes";
    if (f === "screw-piles") return "ask-town-hall";
    return "no";
  }
  return "yes";
}
