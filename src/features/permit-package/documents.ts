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
/** 5.31: the P2 hand-over pieces (images, PV recepție, ghid RNC) also go into P3 — 5.32: and P4 — with level-aware text. */
const P1234: PackageLevel[] = ["P1", "P2", "P3", "P4"];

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
  { id: "images", kind: "written", levels: P1234, signer: "none", status: "ready",
    title: { ro: "Imagini (axonometrii, randare)", en: "Images (axonometric views, render)", nl: "Beelden (axonometrieën, render)" } },
  { id: "cost-estimate", kind: "written", levels: P12, signer: "none", status: "ready",
    title: { ro: "Cost estimativ (orientativ)", en: "Estimated cost (indicative)", nl: "Kostenraming (indicatief)" } },
  { id: "memoriu-p2", kind: "written", levels: P12, signer: "none", status: "ready",
    title: { ro: "Memoriu tehnic simplificat", en: "Simplified technical report", nl: "Vereenvoudigde technische nota" } },
  { id: "fisa-art299", kind: "written", levels: P12, signer: "client", status: "ready",
    title: { ro: "Fișa de conformitate art. 299", en: "Art. 299 compliance sheet", nl: "Conformiteitsfiche art. 299" } },
  // ── P3 notification (5.31): written parts of the simplified project, after the CATUC Anexa 3 structure ──
  { id: "memoriu-sinteza", kind: "written", levels: ["P3"], signer: "designers", status: "ready",
    title: { ro: "Memoriu-sinteză arhitectură (Anexa 3 CATUC)", en: "Architecture summary report (CATUC Annex 3)", nl: "Samenvattende nota architectuur (CATUC bijlage 3)" } },
  { id: "fisa-art294", kind: "written", levels: ["P3"], signer: "designers", status: "ready",
    title: { ro: "Fișa de încadrare art. 294 alin. (2) lit. a) pct. (i)", en: "Art. 294 (2) a) (i) classification sheet", nl: "Indelingsfiche art. 294 (2) a) (i)" } },
  { id: "memoriu-structura", kind: "written", levels: ["P3"], signer: "designers", status: "planned",
    title: { ro: "Memoriu structură (inginer: zăpadă / vânt pe zonă, fundație, prinderi)", en: "Structural report (engineer)", nl: "Nota constructie (ingenieur)" } },
  { id: "quality-plan", kind: "written", levels: P3UP, signer: "designers", status: "planned",
    title: { ro: "Program de control al calității pe faze (inginer)", en: "Phase quality control programme (engineer)", nl: "Kwaliteitscontroleprogramma per fase (ingenieur)" } },
  { id: "materials-dop", kind: "written", levels: P1UP, signer: "none", status: "ready",
    title: { ro: "Listă de materiale și declarații de performanță", en: "Bill of materials and declarations of performance", nl: "Materiaallijst en prestatieverklaringen" } },
  { id: "assembly", kind: "written", levels: P1UP, signer: "none", status: "ready",
    title: { ro: "Instrucțiuni de montaj", en: "Assembly instructions", nl: "Montage-instructies" } },
  { id: "operation", kind: "written", levels: P1UP, signer: "none", status: "ready",
    title: { ro: "Instrucțiuni de exploatare și întreținere", en: "Operation and maintenance instructions", nl: "Gebruiks- en onderhoudsinstructies" } },
  { id: "pv-receptie", kind: "written", levels: P1234, signer: "client", status: "ready",
    title: { ro: "Model proces-verbal de recepție la terminarea lucrărilor", en: "Completion acceptance report (template)", nl: "Model proces-verbaal van oplevering" } },
  { id: "carte-tehnica", kind: "written", levels: P1UP, signer: "none", status: "ready",
    title: { ro: "Cartea tehnică a construcției", en: "Building technical book", nl: "Technisch dossier van het bouwwerk" } },
  { id: "rnc-guide", kind: "written", levels: P1234, signer: "none", status: "ready",
    title: { ro: "Ghid: înscrierea în Registrul Național al Construcțiilor", en: "Guide: National Construction Register entry", nl: "Gids: inschrijving in het nationale bouwregister" } },
  { id: "cerere-art295-9", kind: "written", levels: ["P2"], signer: "client", status: "ready", foundation: "screw-piles",
    title: { ro: "Cerere de încadrare a lucrărilor (art. 295 alin. 9)", en: "Request for works classification (art. 295 (9))", nl: "Verzoek om indeling van de werken (art. 295 lid 9)" } },

  // ── Drawn parts (title block on each sheet) ──
  { id: "zone-plan", kind: "drawn", levels: P3UP, signer: "none", status: "ready", scale: "indicativ",
    title: { ro: "Plan de încadrare în zonă", en: "Location plan", nl: "Liggingsplan" } },
  { id: "site-existing", kind: "drawn", levels: P3UP, signer: "none", status: "ready", scale: "1:500",
    title: { ro: "Plan de situație existent", en: "Existing site plan", nl: "Bestaand situatieplan" } },
  { id: "site-plan", kind: "drawn", levels: P2UP, signer: "none", status: "ready", scale: "1:200",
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
  { id: "electrical", kind: "drawn", levels: P2UP, signer: "none", status: "ready", scale: "1:50",
    title: { ro: "Schemă electrică", en: "Electrical scheme", nl: "Elektrisch schema" } },

  // ── P3 forms (Ordinul 975/2026), mock-ups prefilled for the official forms ──
  { id: "f-not-01", kind: "form", levels: ["P3"], signer: "client", status: "ready",
    title: { ro: "F-NOT_01 — Notificare (machetă precompletată)", en: "F-NOT_01 — Notification (prefilled mock-up)", nl: "F-NOT_01 — Melding (vooraf ingevuld model)" } },
  { id: "f-02", kind: "form", levels: ["P3"], signer: "none", status: "ready",
    title: { ro: "F=02 — Panou de identificare a investiției (model)", en: "F=02 — Site identification panel (model)", nl: "F=02 — Werfbord (model)" } },
  { id: "f-not-07", kind: "form", levels: ["P3"], signer: "client", status: "ready",
    title: { ro: "F-NOT_07 — Anunț de finalizare a lucrărilor și invitație la recepție (model)", en: "F-NOT_07 — End-of-works notice and reception invitation (model)", nl: "F-NOT_07 — Melding einde werken en uitnodiging oplevering (model)" } },
  { id: "vicinity", kind: "drawn", levels: P3UP, signer: "none", status: "planned",
    title: { ro: "Încadrare în vecinătate (fotomontaj pe poza terenului)", en: "Fit in the surroundings (photomontage)", nl: "Inpassing in de omgeving (fotomontage)" } },
  // ── P4 building permit (5.32): stage 1 CU, stage 2 avize, stage 3 D.T.A.C. (CATUC Anexa 2), then the works notices ──
  { id: "memoriu-cu", kind: "written", levels: ["P4"], signer: "designers", status: "ready",
    title: { ro: "Memoriu pentru certificatul de urbanism (descrierea investiției)", en: "Report for the urbanism certificate", nl: "Nota voor het stedenbouwkundig attest" } },
  { id: "avize-list", kind: "written", levels: ["P4"], signer: "none", status: "ready",
    title: { ro: "Lista de lucru a avizelor și acordurilor (după amplasament)", en: "Working list of approvals (by location)", nl: "Werklijst van adviezen (volgens ligging)" } },
  { id: "memoriu-general", kind: "written", levels: ["P4"], signer: "designers", status: "ready",
    title: { ro: "Memoriu tehnic general — arhitectură (Anexa 2 pct. 1.4.2)", en: "General technical report — architecture (Annex 2)", nl: "Algemene technische nota — architectuur (bijlage 2)" } },
  { id: "memorii-specialitate", kind: "written", levels: ["P4"], signer: "designers", status: "ready",
    title: { ro: "Memorii pe specialități (structură, instalații) — de completat de ingineri", en: "Specialty reports (structure, services) — engineers complete", nl: "Specialistische nota's (constructie, installaties) — door ingenieurs aan te vullen" } },
  { id: "fees", kind: "written", levels: ["P4"], signer: "none", status: "ready",
    title: { ro: "Taxe și cote (CU, AC, ISC, timbrul de arhitectură)", en: "Fees and quotas (CU, permit, ISC, architecture stamp)", nl: "Leges en bijdragen (CU, vergunning, ISC, architectuurzegel)" } },
  { id: "networks-plan", kind: "drawn", levels: ["P4"], signer: "none", status: "ready", scale: "1:500",
    title: { ro: "Plan de situație — branșamente și racorduri", en: "Site plan — utility connections", nl: "Situatieplan — aansluitingen" } },
  { id: "f-cu-04", kind: "form", levels: ["P4"], signer: "client", status: "ready",
    title: { ro: "F_CU_04 — Cerere certificat de urbanism (machetă precompletată)", en: "F_CU_04 — Urbanism certificate request (prefilled mock-up)", nl: "F_CU_04 — Aanvraag stedenbouwkundig attest (vooraf ingevuld model)" } },
  { id: "f-a-01", kind: "form", levels: ["P4"], signer: "client", status: "ready",
    title: { ro: "F_A_01 — Cerere autorizație de construire (machetă precompletată)", en: "F_A_01 — Building permit request (prefilled mock-up)", nl: "F_A_01 — Aanvraag bouwvergunning (vooraf ingevuld model)" } },
  { id: "f-a-03", kind: "form", levels: ["P4"], signer: "client", status: "ready",
    title: { ro: "F_A_03 — Declarație pe propria răspundere (machetă)", en: "F_A_03 — Own-responsibility declaration (mock-up)", nl: "F_A_03 — Verklaring op eigen verantwoordelijkheid (model)" } },
  { id: "f-a-08-09", kind: "form", levels: ["P4"], signer: "client", status: "ready",
    title: { ro: "F_A_08 / F_A_09 — Înștiințare începerea lucrărilor (primărie / ISC, model)", en: "F_A_08 / F_A_09 — Start-of-works notices (model)", nl: "F_A_08 / F_A_09 — Meldingen start werken (model)" } },
  { id: "f-a-10-11", kind: "form", levels: ["P4"], signer: "client", status: "ready",
    title: { ro: "F_A_10 / F_A_11 — Înștiințare terminarea lucrărilor (primărie / ISC, model)", en: "F_A_10 / F_A_11 — End-of-works notices (model)", nl: "F_A_10 / F_A_11 — Meldingen einde werken (model)" } },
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
