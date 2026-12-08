/**
 * Module heights — ONE data source (5.12 → 5.18 → 5.23).
 *
 * Costin, 8–9 Dec 2026 (docs/MCA-DOC-SISTEM-MODUL-DECIZII-2026-12-09.md §2):
 * three variants in the MVP, all with the same flat EPDM roof:
 *   low      ≤ 2.50 m total, ≈ 1.90 m clear — the only one for the rural
 *            no-formalities route (CATUC art. 299 alin. (2) lit. c), P2)
 *   medium     3.00 m total, ≈ 2.40 m clear — transport / flexibility balance
 *   standard   3.30 m total, ≈ 2.70 m clear — "tall", maximum comfort
 * medium and standard need a notification (P3) or a building permit.
 *
 * Totals are COMPUTED from the vertical stack (R10 §2):
 *   space under the module 0.15 + floor cassette 0.25 + clear + flat roof 0.20.
 * Change a layer here and every label, spec row, drawing and P2 text follows.
 *
 * The id "standard" stays for the tall module so saved projects (no field =
 * "standard") do not change. Not reviewed by an engineer or an architect.
 */
import type { LocalText } from "../rules/types";

export type HeightVariant = "standard" | "medium" | "low";

/** Display order everywhere (pickers, specs): low → medium → tall. */
export const HEIGHT_ORDER: HeightVariant[] = ["low", "medium", "standard"];

/** Space ground → underside of the floor cassette (pads / screw piles), m. */
export const GROUND_GAP_M = 0.15;
/** Timber floor cassette, m (R10 §5). */
export const FLOOR_CASSETTE_M = 0.25;
/** Flat roof, m (R10 §2, §6): joists 120 + OSB 18 + PIR 60 + EPDM ≈ 0.199 — must equal the sum of the MVP roof layers (tierBuildUps.ts, tested). */
export const FLAT_ROOF_M = 0.2;

/** Clear height inside per variant, m — the only height that is typed. */
const CLEAR_M: Record<HeightVariant, number> = { low: 1.9, medium: 2.4, standard: 2.7 };

export interface HeightSpec {
  /** Clear height inside, m (3D walls + rule checker ceiling). */
  clearM: number;
  /** Total height from the ground, m = gap + floor + clear + roof. */
  totalM: number;
  /** Door leaf height, m (3D). */
  doorM: number;
  /** Window head, m (3D). Sill stays 0.9 m. */
  windowTopM: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Total height from the vertical stack, m. */
export const stackTotalM = (clearM: number) => r2(GROUND_GAP_M + FLOOR_CASSETTE_M + clearM + FLAT_ROOF_M);

function spec(v: HeightVariant, doorM: number, windowTopM: number): HeightSpec {
  return { clearM: CLEAR_M[v], totalM: stackTotalM(CLEAR_M[v]), doorM, windowTopM };
}

export const MODULE_HEIGHTS: Record<HeightVariant, HeightSpec> = {
  standard: spec("standard", 2.1, 2.1),
  medium: spec("medium", 2.1, 2.1),
  low: spec("low", 1.8, 1.7),
};

/** Tall / standard module total height, m (computed: 3.30). */
export const STANDARD_TOTAL_M = MODULE_HEIGHTS.standard.totalM;

export function heightSpec(v: HeightVariant | undefined): HeightSpec {
  return MODULE_HEIGHTS[v ?? "standard"];
}

/** Checker ceiling in cm (rules/ work in cm). */
export const ceilingCm = (v: HeightVariant | undefined) => Math.round(heightSpec(v).clearM * 100);

/** The tallest variant of a set of modules (it sets the building height). */
export function tallestVariant(vs: (HeightVariant | undefined)[]): HeightVariant {
  if (!vs.length) return "standard";
  return vs.map((v) => v ?? "standard").reduce((a, b) => (heightSpec(b).totalM > heightSpec(a).totalM ? b : a));
}

/** Permit route each height can use: low → P2 (no formalities), medium / tall → P3 (notification) or more. */
export const HEIGHT_ROUTE: Record<HeightVariant, "P2" | "P3"> = { low: "P2", medium: "P3", standard: "P3" };

/** "2,50" (ro/nl) / "2.50" (en). */
const m2 = (n: number, lang: keyof LocalText) => (lang === "en" ? n.toFixed(2) : n.toFixed(2).replace(".", ","));

function optionText(v: HeightVariant): LocalText {
  const h = MODULE_HEIGHTS[v];
  const name = {
    low: { ro: "Jos", en: "Low", nl: "Laag" },
    medium: { ro: "Mediu", en: "Medium", nl: "Middel" },
    standard: { ro: "Înalt / standard", en: "Tall / standard", nl: "Hoog / standaard" },
  }[v];
  const route = {
    low: { ro: "fără formalități (P2)", en: "no formalities (P2)", nl: "zonder formaliteiten (P2)" },
    medium: { ro: "notificare (P3)", en: "notification (P3)", nl: "melding (P3)" },
    standard: { ro: "notificare (P3)", en: "notification (P3)", nl: "melding (P3)" },
  }[v];
  const sign = v === "low" ? "≤ " : "";
  const out = {} as LocalText;
  for (const l of ["ro", "en", "nl"] as const) {
    const total = { ro: "total", en: "total", nl: "totaal" }[l];
    const clear = { ro: "liber", en: "clear", nl: "vrij" }[l];
    out[l] = `${name[l]} (${sign}${m2(h.totalM, l)} m ${total}, ~${m2(h.clearM, l)} m ${clear}) · ${route[l]}`;
  }
  return out;
}

export const HEIGHT_TEXT = {
  label: { ro: "Înălțimea modulului", en: "Module height", nl: "Modulehoogte" },
  standard: optionText("standard"),
  medium: optionText("medium"),
  low: optionText("low"),
  /** Short note shown wherever the height is chosen. */
  note: {
    ro: `Toate cele trei înălțimi au acoperiș plat. Doar modulul jos (≤ ${m2(MODULE_HEIGHTS.low.totalM, "ro")} m) poate intra la anexele fără formalități din mediul rural (CATUC art. 299 alin. (2) lit. c), dacă e ≤ 20 mp, fără fundație și demontabil). Înăuntru rămân doar ~${m2(MODULE_HEIGHTS.low.clearM, "ro")} m: bun pentru magazie, foișor, bucătărie de vară. Pentru confort recomandăm modulul mediu (${m2(MODULE_HEIGHTS.medium.totalM, "ro")} m) sau înalt / standard (${m2(MODULE_HEIGHTS.standard.totalM, "ro")} m); acestea cer de obicei notificare (proiect simplificat semnat de arhitect, formular F-NOT_01, taxă, aprobare tacită în 15 zile lucrătoare, recepție) sau autorizație de construire (certificat de urbanism, proiect PAC, avize). Decide certificatul de urbanism.`,
    en: `All three heights have a flat roof. Only the low module (≤ ${m2(MODULE_HEIGHTS.low.totalM, "en")} m) can fit the rural no-formalities annex route (CATUC art. 299 (2) c), if ≤ 20 m², without foundation and demountable). Only ~${m2(MODULE_HEIGHTS.low.clearM, "en")} m is left inside: fine for a shed, gazebo or summer kitchen. For comfort we recommend the medium (${m2(MODULE_HEIGHTS.medium.totalM, "en")} m) or tall / standard module (${m2(MODULE_HEIGHTS.standard.totalM, "en")} m); they usually need a notification (simplified project signed by an architect, form F-NOT_01, fee, tacit approval after 15 working days, reception) or a building permit (urbanism certificate, PAC project, approvals). The urbanism certificate decides.`,
    nl: `Alle drie de hoogtes hebben een plat dak. Alleen de lage module (≤ ${m2(MODULE_HEIGHTS.low.totalM, "nl")} m) kan passen in de landelijke route zonder formaliteiten (CATUC art. 299 lid (2) c), bij ≤ 20 m², zonder fundering en demonteerbaar). Binnen blijft maar ~${m2(MODULE_HEIGHTS.low.clearM, "nl")} m: goed voor een schuur, prieel of zomerkeuken. Voor comfort raden we de middelhoge (${m2(MODULE_HEIGHTS.medium.totalM, "nl")} m) of hoge / standaardmodule (${m2(MODULE_HEIGHTS.standard.totalM, "nl")} m) aan; die vragen meestal een melding (vereenvoudigd project getekend door een architect, formulier F-NOT_01, leges, stilzwijgende goedkeuring na 15 werkdagen, oplevering) of een bouwvergunning (stedenbouwkundig certificaat, PAC-project, adviezen). Het stedenbouwkundig certificaat beslist.`,
  },
  notForType: {
    ro: "Nerecomandat pentru acest tip de cameră (înălțime prea mică).",
    en: "Not recommended for this room type (too low).",
    nl: "Niet aanbevolen voor dit kamertype (te laag).",
  },
} satisfies Record<string, LocalText>;

/** 3D walls (WallBuilder `heights`): wall = clear height, door leaf, window head. */
export function wallHeights(v: HeightVariant | undefined): { wall: number; door: number; windowTop: number } {
  const h = heightSpec(v);
  return { wall: h.clearM, door: h.doorM, windowTop: h.windowTopM };
}
