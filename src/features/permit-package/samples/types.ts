/**
 * 5.25 — sample PDFs per package level (P0–P5), so Costin can see and correct
 * the structure before the missing content is built. Data model of the
 * "skeleton" PDFs: every item a level needs, with what it will contain, where
 * its data comes from in the app, who signs and whether it exists today.
 * Sources: docs/MCA-DOC-PACHETE-CONTINUT-P0-P4-2026-12-08.md,
 * docs/MCA-DOC-NIVELURI-AUTORIZARE-ANEXA-2026-12-07.md,
 * docs/MCA-DOC-SISTEM-MODUL-DECIZII-2026-12-09.md. Romanian only (legal files).
 */

export type SampleLevelId = "P0" | "P3" | "P3-CASA" | "P4" | "P5";

/**
 * exista = generated today by permit-package (or the app) · partial = exists, to adapt ·
 * de-construit = template still to build · extern = comes from the client or an institution ·
 * de-definit = content not defined in the docs yet · nu-se-aplica = listed for completeness.
 */
export type ItemStatus = "exista" | "partial" | "de-construit" | "extern" | "de-definit" | "nu-se-aplica";

export const STATUS_RO: Record<ItemStatus, string> = {
  exista: "există",
  partial: "parțial — există, de adaptat",
  "de-construit": "de construit",
  extern: "extern — client / instituție",
  "de-definit": "de definit",
  "nu-se-aplica": "nu se aplică (de regulă)",
};

export const STATUS_COLOR: Record<ItemStatus, string> = {
  exista: "#1B6E3A",
  partial: "#9A6A00",
  "de-construit": "#B3261E",
  extern: "#3A5A8C",
  "de-definit": "#6B3FA0",
  "nu-se-aplica": "#777777",
};

/** Groups, in borderou order. */
export type ItemGroup =
  | "Formulare"
  | "Piese scrise"
  | "Piese desenate"
  | "Acte de la client"
  | "Avize și acorduri"
  | "Studii"
  | "Cereri"
  | "Pe șantier și după";

export const GROUP_ORDER: ItemGroup[] = [
  "Formulare", "Piese scrise", "Piese desenate", "Studii", "Avize și acorduri", "Cereri", "Acte de la client", "Pe șantier și după",
];

/** Real content generated today, appended after the mock page. Sheet numbers = drawing set (A-01 … A-06). */
export type RealRef =
  | "memoriu" | "fisa" | "materiale" | "montaj" | "exploatare" | "pv" | "carte" | "rnc" | "cerere295"
  | "A-01" | "A-02" | "A-03" | "A-04" | "A-05" | "A-06";

export interface SampleItem {
  code: string;
  group: ItemGroup;
  title: string;
  /** Legal basis or source document, short. */
  legal?: string;
  /** What the finished piece will contain. */
  contains: string[];
  /** Where the data comes from in the app (A dosar client · B datele locului · C proiect). */
  source: string;
  /** Who signs: "—", "beneficiarul", "arhitect (TNA) + inginer" … */
  signer: string;
  status: ItemStatus;
  /** Real pages shown after the mock page. */
  real?: RealRef[];
}

export interface SampleLevel {
  id: SampleLevelId;
  fileName: string;
  title: string;
  /** Legal route, one line. */
  route: string;
  /** When it applies. */
  when: string;
  /** What is filed at the town hall. */
  filing: string;
  /** Who signs, summary. */
  signatures: string;
  /** What happens after filing (deadlines), if known. */
  after?: string;
  /** Open questions (❓ in the docs). */
  open: string[];
  items: SampleItem[];
}

export const EXAMPLE_MARK_RO = "EXEMPLU – structură, nu document valabil";

/** The PDF font has no "❓": print "(?)" instead (the markdown README keeps ❓). */
const q = (t: string) => t.replace(/\s*❓/g, " (?)");
export function pdfSafe(level: SampleLevel): SampleLevel {
  return {
    ...level, title: q(level.title), route: q(level.route), when: q(level.when), filing: q(level.filing),
    signatures: q(level.signatures), after: level.after && q(level.after), open: level.open.map(q),
    items: level.items.map((i) => ({ ...i, title: q(i.title), legal: i.legal && q(i.legal), contains: i.contains.map(q), source: q(i.source), signer: q(i.signer) })),
  };
}
