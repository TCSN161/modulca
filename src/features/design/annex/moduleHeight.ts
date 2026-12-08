/**
 * 5.12 — module height variants (Costin, 30 Nov 2026).
 *
 * standard = today's module (2.70 m clear inside, about 3.0 m total from the
 *   ground: floor cassette + flat roof, R3 §6 #4 / R7 §4–§5 estimate).
 * low = "≤ 2,5 m total, flat roof" for the rural no-formalities route
 *   (CATUC art. 299 alin. (2) lit. c): height 2.5 m). R7 §5: 2.50 − ~0.15
 *   ground clearance − ~0.25 floor − 0.15…0.35 roof ≈ 1.75–1.95 m clear inside,
 *   so we draw 1.90 m and keep it for T1/T2, non-habitable uses.
 *
 * The standard module stays the default: `ModuleConfig.heightVariant` is
 * optional and missing = "standard", so saved projects do not change.
 * Not reviewed by an engineer or an architect: draft values.
 */
import type { LocalText } from "../rules/types";

export type HeightVariant = "standard" | "low";

export interface HeightSpec {
  /** Clear height inside, m (3D walls + rule checker ceiling). */
  clearM: number;
  /** Total height from the ground, m (permit question "annex height"). */
  totalM: number;
  /** Door leaf height, m (3D). */
  doorM: number;
  /** Window head, m (3D). Sill stays 0.9 m. */
  windowTopM: number;
}

/**
 * 5.18 — standard module total height from the ground, m. The ONE place to change it.
 * TODO(Costin, W50): decide the standard total height (code 3.0 m; the P2 section adds up
 * 0.15 gap + 0.25 floor + 2.70 clear + 0.20 roof = 3.30 m). Labels, specs and checks follow.
 */
export const STANDARD_TOTAL_M = 3.0;

export const MODULE_HEIGHTS: Record<HeightVariant, HeightSpec> = {
  standard: { clearM: 2.7, totalM: STANDARD_TOTAL_M, doorM: 2.1, windowTopM: 2.1 },
  low: { clearM: 1.9, totalM: 2.5, doorM: 1.8, windowTopM: 1.7 },
};

export function heightSpec(v: HeightVariant | undefined): HeightSpec {
  return MODULE_HEIGHTS[v ?? "standard"];
}

/** Checker ceiling in cm (rules/ work in cm). */
export const ceilingCm = (v: HeightVariant | undefined) => Math.round(heightSpec(v).clearM * 100);

export const HEIGHT_TEXT = {
  label: { ro: "Înălțimea modulului", en: "Module height", nl: "Modulehoogte" },
  standard: {
    ro: `Standard (~${STANDARD_TOTAL_M.toFixed(1).replace(".", ",")} m total, 2,70 m liber)`,
    en: `Standard (~${STANDARD_TOTAL_M.toFixed(1)} m total, 2.70 m clear)`,
    nl: `Standaard (~${STANDARD_TOTAL_M.toFixed(1).replace(".", ",")} m totaal, 2,70 m vrij)`,
  },
  low: {
    ro: "Jos (≤ 2,5 m total, acoperiș plat, ~1,90 m liber)",
    en: "Low (≤ 2.5 m total, flat roof, ~1.90 m clear)",
    nl: "Laag (≤ 2,5 m totaal, plat dak, ~1,90 m vrij)",
  },
  /** Short note shown wherever the low option is offered. */
  note: {
    ro: "Modulul jos (≤ 2,5 m, acoperiș plat) poate intra la anexele fără formalități din mediul rural (CATUC art. 299 alin. (2) lit. c), dacă e ≤ 20 mp, fără fundație și demontabil). Înăuntru rămân doar ~1,90 m: bun pentru magazie, foișor, bucătărie de vară. Pentru confort recomandăm modulul standard; acesta cere de obicei notificare (proiect simplificat semnat de arhitect, formular F-NOT_01, taxă, aprobare tacită în 15 zile lucrătoare, recepție) sau autorizație de construire (certificat de urbanism, proiect PAC, avize). Decide certificatul de urbanism.",
    en: "The low module (≤ 2.5 m, flat roof) can fit the rural no-formalities annex route (CATUC art. 299 (2) c), if ≤ 20 m², without foundation and demountable). Only ~1.90 m is left inside: fine for a shed, gazebo or summer kitchen. For comfort we recommend the standard module; it usually needs a notification (simplified project signed by an architect, form F-NOT_01, fee, tacit approval after 15 working days, reception) or a building permit (urbanism certificate, PAC project, approvals). The urbanism certificate decides.",
    nl: "De lage module (≤ 2,5 m, plat dak) kan passen in de landelijke route zonder formaliteiten (CATUC art. 299 lid (2) c), bij ≤ 20 m², zonder fundering en demonteerbaar). Binnen blijft maar ~1,90 m: goed voor een schuur, prieel of zomerkeuken. Voor comfort raden we de standaardmodule aan; die vraagt meestal een melding (vereenvoudigd project getekend door een architect, formulier F-NOT_01, leges, stilzwijgende goedkeuring na 15 werkdagen, oplevering) of een bouwvergunning (stedenbouwkundig certificaat, PAC-project, adviezen). Het stedenbouwkundig certificaat beslist.",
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
