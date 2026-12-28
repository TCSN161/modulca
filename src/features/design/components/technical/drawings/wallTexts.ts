/** Texts of the wall legend and of the wall detail sheet (1.09), RO / EN / NL. Layer names come from specs/tierBuildUps.ts. */
import type { LocalText } from "../../../rules/types";

export type Lang = keyof LocalText;

/** Titles of the sheets; English = drawingConstants DRAWING_LABELS. */
export const SHEET_TITLE: Record<string, LocalText> = {
  "combined-plan": { ro: "PLANUL CASEI", en: "COMBINED FLOOR PLAN", nl: "PLATTEGROND HUIS" },
  "floor-plan": { ro: "PLANUL MODULULUI", en: "FLOOR PLAN", nl: "PLATTEGROND MODULE" },
  "section-aa": { ro: "SECȚIUNEA A-A", en: "SECTION A-A", nl: "DOORSNEDE A-A" },
  "front-elevation": { ro: "FAȚADA PRINCIPALĂ", en: "FRONT ELEVATION", nl: "VOORGEVEL" },
  "mep-plan": { ro: "PLANUL DE INSTALAȚII", en: "MEP PLAN", nl: "INSTALLATIEPLAN" },
  "foundation-detail": { ro: "DETALIU DE FUNDAȚIE", en: "FOUNDATION DETAIL", nl: "FUNDERINGSDETAIL" },
  "wall-detail": { ro: "DETALIU DE PERETE: STRATURI ȘI STRUCTURĂ", en: "WALL DETAIL: LAYERS AND TIMBER FRAME", nl: "WANDDETAIL: LAGEN EN HOUTSKELET" },
};

export const WALL_TEXT = {
  outsideIn: { ro: "PERETE EXTERIOR, din exterior spre interior", en: "EXTERIOR WALL, from outside to inside", nl: "BUITENWAND, van buiten naar binnen" },
  structure: { ro: "STRUCTURA DE LEMN", en: "TIMBER STRUCTURE", nl: "HOUTCONSTRUCTIE" },
  finishes: { ro: "FINISAJE", en: "FINISHES", nl: "AFWERKING" },
  film: { ro: "folie", en: "film", nl: "folie" },
  tbd: { ro: "de stabilit", en: "tbd", nl: "n.t.b." },
  total: { ro: "Grosime totală", en: "Total thickness", nl: "Totale dikte" },
  layer: { ro: "STRAT", en: "LAYER", nl: "LAAG" },
  thickness: { ro: "GROSIME", en: "THICKNESS", nl: "DIKTE" },
  corner: { ro: "1. COLȚ, văzut de sus (1:5)", en: "1. CORNER, seen from above (1:5)", nl: "1. HOEK, van boven gezien (1:5)" },
  enlarged: { ro: "2. STRATURILE, mărite", en: "2. THE LAYERS, enlarged", nl: "2. DE LAGEN, vergroot" },
  between: { ro: "3. PERETELE DINTRE MODULE (1:5)", en: "3. WALL BETWEEN MODULES (1:5)", nl: "3. WAND TUSSEN MODULES (1:5)" },
  outside: { ro: "exterior", en: "outside", nl: "buiten" },
  inside: { ro: "interior", en: "inside", nl: "binnen" },
  room: { ro: "modul", en: "module", nl: "module" },
  post: { ro: "Stâlp de colț 10 × 10 cm, lemn C24", en: "Corner post 10 × 10 cm, C24 timber", nl: "Hoekstijl 10 × 10 cm, hout C24" },
  side: { ro: "Latura cadrului 5 × 10 cm, lipită de stâlp", en: "Frame side 5 × 10 cm, against the post", nl: "Zijstijl van het frame 5 × 10 cm, tegen de hoekstijl" },
  upright: { ro: "Montant pe panoul exterior, 5 cm adâncime", en: "Upright of the outer panel, 5 cm deep", nl: "Stijl van het buitenpaneel, 5 cm diep" },
  inner: { ro: "Montant pe panoul interior, în golul de instalații", en: "Upright of the inner panel, in the service cavity", nl: "Stijl van het binnenpaneel, in de installatiezone" },
  one: { ro: "Un singur perete între două module: panou și finisaj 7,5 | cadru 10 | panou și finisaj 7,5 cm.", en: "One wall between two modules: panel and finish 7.5 | frame 10 | panel and finish 7.5 cm.", nl: "Eén wand tussen twee modules: paneel en afwerking 7,5 | frame 10 | paneel en afwerking 7,5 cm." },
  note: { ro: "Orientativ. De confirmat de inginer și de arhitect.", en: "Orientative. To be confirmed by the engineer and the architect.", nl: "Indicatief. Te bevestigen door de constructeur en de architect." },
  levelWall: { ro: "Nivelul ales: perete de {cm} cm, vezi Detaliu perete.", en: "Chosen level: {cm} cm wall, see Wall detail.", nl: "Gekozen niveau: wand van {cm} cm, zie Wanddetail." },
  u: { ro: "U estimat al peretelui", en: "Estimated wall U value", nl: "Geschatte U-waarde van de wand" },
  uNote: { ro: "nu este o valoare garantată", en: "not a guaranteed value", nl: "geen gegarandeerde waarde" },
  floorFinish: { ro: "Pardoseală", en: "Floor", nl: "Vloer" },
  wallFinish: { ro: "Pereți", en: "Walls", nl: "Wanden" },
} satisfies Record<string, LocalText>;

/** "Gypsum fibre board (EN 15283-2)" → without the standard, which the specifications list. */
export const shortName = (s: string) => s.replace(/\s*\(EN [^)]+\)/, "");

export const decimal = (n: number, lang: Lang) => (lang === "en" ? String(n) : String(n).replace(".", ","));

/** Lines of at most `max` characters. */
export function wrap(text: string, max: number): string[] {
  const out = [""];
  for (const w of text.split(" ")) {
    const last = out[out.length - 1];
    if (last && last.length + 1 + w.length > max) out.push(w);
    else out[out.length - 1] = last ? `${last} ${w}` : w;
  }
  return out;
}

/** "LIVINGROOM" and "Living Room" are one name. */
export const sameName = (a: string, b: string) => a.replace(/\s/g, "").toLowerCase() === b.replace(/\s/g, "").toLowerCase();
