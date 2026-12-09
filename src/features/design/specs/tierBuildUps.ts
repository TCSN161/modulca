/**
 * Wall / floor / roof build-ups per tier — 5.23: from R10 (supplier
 * documentation, `docs/research/2026-12-09-R10-real-build-ups-suppliers.md`
 * §1, §3–§6, §8), replacing the R7 set (5.18).
 *
 * MVP (Costin, 8–9 Dec 2026): ONE 25 cm wall, asymmetric — ≈ 5 cm inside the
 * frame, 10 cm frame, ≈ 10 cm outside → 2.50 m interior. T3 is that wall;
 * T2 is the same wall without the outer wood-fibre board; T1 is the summer
 * shell. T4 = the 30 cm symmetric wall (premium, AFTER the MVP: interior
 * 2.40 m, not in the app geometry). T5 is out of the offer until calculated.
 * Floor: 25 cm cassette. Roof: flat warm roof with EPDM for every height.
 *
 * One source for every screen that lists layers (Technical → Specifications,
 * Wall Detail drawing). ORIENTATIVE: not checked by an engineer or an
 * architect (R10 §10, January 2027). U values are estimates (EN ISO 6946
 * simplified, no thermal bridges), never a guarantee.
 * `mm: null` = thickness not set yet; `mm: 0` = a membrane, film or mesh.
 */
import type { LocalText } from "../rules/types";

export type TierId = "T1" | "T2" | "T3" | "T4";

/** Drives the hatch in the Wall Detail drawing. */
export type LayerKind =
  | "board" | "osb" | "frame" | "joist" | "wool" | "fibre" | "pir"
  | "membrane" | "cavity" | "batten" | "cladding" | "deck";

export interface Layer {
  mm: number | null;
  kind: LayerKind;
  name: LocalText;
}

export interface TierBuildUp {
  id: TierId;
  use: LocalText;
  /** "mvp" = offered now; "after-mvp" = premium, shown for information only. */
  status: "mvp" | "after-mvp";
  /** Wall, inside → outside. */
  wall: Layer[];
  /** Floor, top → bottom. */
  floor: Layer[];
  /** Roof, inside → outside. */
  roof: Layer[];
  /** U ESTIMATE, W/(m²·K), without thermal bridges (R10 §8: add ~15 %). Not a guaranteed value. */
  u: { wall: number; floor: number; roof: number };
}

const L = (mm: number | null, kind: LayerKind, ro: string, en: string, nl: string): Layer => ({ mm, kind, name: { ro, en, nl } });

// ── Wall layers (R10 §3, §4) ──
const GYPSUM_FIBRE = L(12.5, "board", "Placă gips-fibră (EN 15283-2)", "Gypsum fibre board (EN 15283-2)", "Gipsvezelplaat (EN 15283-2)");
const SERVICE_BATTENS = L(25, "batten", "Șipci 50×25, gol de instalații", "Battens 50×25, service cavity", "Regels 50×25, installatiezone");
const VCL_VARIABLE = L(0, "membrane", "Membrană de vapori cu sd variabil, bandată", "Variable-sd vapour control membrane, taped", "Vochtvariabele dampremmer, afgeplakt");
const OSB12 = L(12, "osb", "OSB/3 12 mm, îmbinări bandate", "OSB/3 12 mm, taped joints", "OSB/3 12 mm, afgeplakte naden");
const FRAME_MW = L(100, "frame", "Cadru lemn C24 + vată minerală 100", "Timber frame C24 + mineral wool 100", "Houtskelet C24 + minerale wol 100");
const FIBRE55 = L(55, "fibre", "Placă fibră de lemn exterioară (EN 13171)", "Wood-fibre sheathing board (EN 13171)", "Houtvezel-buitenplaat (EN 13171)");
const UV_MEMBRANE = L(0, "membrane", "Membrană de fațadă rezistentă UV (EN 13859-2)", "UV-resistant façade membrane (EN 13859-2)", "UV-bestendig gevelmembraan (EN 13859-2)");
const VENT_BATTENS = L(25, "batten", "Șipci 50×25, strat de aer ventilat", "Battens 50×25, ventilated air gap", "Regels 50×25, geventileerde spouw");
const CLAD = L(20, "cladding", "Lambriu exterior din lemn", "Timber cladding", "Houten gevelbekleding");

// ── Floor cassette 25 cm, top → bottom (R10 §5) ──
const FLOOR_OSB22 = L(22, "osb", "OSB/3 22 mm nut-feder, bandat", "OSB/3 22 mm tongue & groove, taped", "OSB/3 22 mm messing-groef, afgeplakt");
const FLOOR_JOISTS_200 = L(200, "joist", "Grinzi lemn 200 + vată minerală", "Timber joists 200 + mineral wool", "Houten balken 200 + minerale wol");
const DHF15 = L(15, "fibre", "Placă DHF sub podea, etanșă la vânt, bandată", "DHF board under the floor, windtight, taped", "DHF-plaat onder de vloer, winddicht, afgeplakt");
const MESH = L(0, "membrane", "Plasă metalică anti-rozătoare", "Rodent mesh (galvanised steel)", "Knaagdiergaas (verzinkt staal)");

// ── Flat warm roof with EPDM, inside → outside (R10 §6) ──
const ROOF_JOISTS = L(120, "joist", "Grinzi lemn 80×120, gol neventilat", "Timber joists 80×120, unvented void", "Houten balken 80×120, ongeventileerde ruimte");
const ROOF_OSB18 = L(18, "deck", "OSB/3 18 mm, cu pantă", "OSB/3 18 mm deck, laid to falls", "OSB/3 18 mm dakbeschot, op afschot");
const ROOF_VCL = L(0, "membrane", "Barieră de vapori de terasă", "Flat-roof vapour barrier", "Dampscherm plat dak");
const EPDM = L(1.14, "membrane", "Membrană EPDM 1,14 mm (EN 13956)", "EPDM membrane 1.14 mm (EN 13956)", "EPDM-membraan 1,14 mm (EN 13956)");
const pir = (mm: number) => L(mm, "pir", `PIR pentru terase ${mm} mm (EN 13165)`, `Flat-roof PIR ${mm} mm (EN 13165)`, `PIR voor platte daken ${mm} mm (EN 13165)`);

/**
 * 5.23 (MAIN review): the MVP roof must fit the 0.20 m roof of the height
 * stack (moduleHeight.ts FLAT_ROOF_M): joists 120 + OSB 18 + PIR 60 + EPDM
 * 1.14 ≈ 199 mm. R10 §6 trade-off: PIR 100 (U ≈ 0.20) would need ≈ 0.24 m
 * and raise every total; PIR 60 gives U ≈ 0.31 (ESTIMATE). PIR thickness
 * and the joist depth are for the engineer to confirm (R10 §10 q2, q8).
 */
export const MVP_ROOF_PIR_MM = 60;

export const TIERS: TierBuildUp[] = [
  {
    id: "T1",
    status: "mvp",
    use: { ro: "Vară: foișor, magazie, bucătărie de vară, carport (neizolat)", en: "Summer: gazebo, shed, summer kitchen, carport (uninsulated)", nl: "Zomer: prieel, schuur, zomerkeuken, carport (niet geïsoleerd)" },
    wall: [
      L(12, "osb", "OSB/3 12 mm", "OSB/3 12 mm", "OSB/3 12 mm"),
      L(100, "frame", "Cadru lemn C24, neizolat", "Timber frame C24, no insulation", "Houtskelet C24, niet geïsoleerd"),
      L(0, "membrane", "Membrană de fațadă (EN 13859-2)", "Façade membrane (EN 13859-2)", "Gevelmembraan (EN 13859-2)"),
      VENT_BATTENS, CLAD,
    ],
    floor: [
      L(28, "deck", "Dușumea / deck", "Decking / boards", "Vlonder / planken"),
      L(160, "joist", "Grinzi lemn, dedesubt deschis", "Timber joists, open underside", "Houten balken, open onderzijde"),
      MESH,
    ],
    roof: [ROOF_JOISTS, ROOF_OSB18, EPDM],
    u: { wall: 1.6, floor: 1.8, roof: 3.2 },
  },
  {
    id: "T2",
    status: "mvp",
    use: { ro: "Sezonier: atelier, depozitare, cameră tehnică, garaj", en: "Seasonal: workshop, storage, technical room, garage", nl: "Seizoen: werkplaats, opslag, technische ruimte, garage" },
    wall: [GYPSUM_FIBRE, SERVICE_BATTENS, VCL_VARIABLE, OSB12, FRAME_MW, UV_MEMBRANE, VENT_BATTENS, CLAD],
    floor: [FLOOR_OSB22, L(160, "joist", "Grinzi lemn 160 + vată minerală", "Timber joists 160 + mineral wool", "Houten balken 160 + minerale wol"), DHF15, MESH],
    roof: [ROOF_JOISTS, ROOF_OSB18, ROOF_VCL, pir(MVP_ROOF_PIR_MM), EPDM],
    u: { wall: 0.37, floor: 0.24, roof: 0.31 },
  },
  {
    id: "T3",
    status: "mvp",
    use: { ro: "Tot anul (MVP): birou de grădină, sală de sport, baie — perete 25 cm", en: "All-year (MVP): garden office, gym, bathroom — 25 cm wall", nl: "Heel het jaar (MVP): tuinkantoor, fitnessruimte, badkamer — wand 25 cm" },
    wall: [GYPSUM_FIBRE, SERVICE_BATTENS, VCL_VARIABLE, OSB12, FRAME_MW, FIBRE55, UV_MEMBRANE, VENT_BATTENS, CLAD],
    floor: [FLOOR_OSB22, FLOOR_JOISTS_200, DHF15, MESH],
    roof: [ROOF_JOISTS, ROOF_OSB18, ROOF_VCL, pir(MVP_ROOF_PIR_MM), EPDM],
    u: { wall: 0.25, floor: 0.2, roof: 0.31 },
  },
  {
    id: "T4",
    status: "after-mvp",
    use: { ro: "Premium, după MVP: perete 30 cm simetric (interior 2,40 m); acoperiș PIR 140 ≈ 28 cm, cere altă înălțime totală", en: "Premium, after the MVP: 30 cm symmetric wall (2.40 m inside); PIR 140 roof ≈ 28 cm needs another total height", nl: "Premium, na de MVP: symmetrische wand 30 cm (2,40 m binnen); PIR-140-dak ≈ 28 cm vraagt een andere totale hoogte" },
    wall: [
      L(25, "board", "Două plăci gips-fibră 2×12,5 (EN 15283-2)", "Two gypsum fibre boards 2×12.5 (EN 15283-2)", "Twee gipsvezelplaten 2×12,5 (EN 15283-2)"),
      L(60, "wool", "Strat de instalații pe șipci + vată minerală", "Service layer on battens + mineral wool", "Installatiezone op regels + minerale wol"),
      VCL_VARIABLE,
      L(15, "osb", "OSB/3 15 mm, îmbinări bandate", "OSB/3 15 mm, taped joints", "OSB/3 15 mm, afgeplakte naden"),
      FRAME_MW, FIBRE55, UV_MEMBRANE, VENT_BATTENS, CLAD,
    ],
    floor: [FLOOR_OSB22, FLOOR_JOISTS_200, DHF15, MESH],
    roof: [ROOF_JOISTS, ROOF_OSB18, ROOF_VCL, pir(140), EPDM],
    u: { wall: 0.19, floor: 0.2, roof: 0.15 },
  },
];

/** Default tier shown first: T3, the MVP's 25 cm all-year wall. */
export const DEFAULT_TIER: TierId = "T3";

export function tierBuildUp(id: TierId): TierBuildUp {
  return TIERS.find((t) => t.id === id) ?? TIERS[2];
}

/** Sum of the layers that have a thickness, mm (≈: membranes count as 0). */
export function totalMm(layers: Layer[]): number {
  return Math.round(layers.reduce((s, l) => s + (l.mm ?? 0), 0));
}

/** The MVP wall (T3), mm — 25 cm, matches MODULE_WALL_M in the app geometry. */
export const MVP_WALL_MM = totalMm(tierBuildUp("T3").wall);

/**
 * Short Romanian notes of the MVP build-up (T3) for the P2 drawings and the
 * memoriu (outside → inside for the wall, as read on a section). Same layers
 * as TIERS T3 above; orientative (R10).
 */
export const MVP_BUILDUP_RO = {
  wall: "perete 25 cm: lambriu 20, șipci 25 ventilat, membrană UV, fibră de lemn 55, cadru C24 100 + vată, OSB 12, membrană de vapori, șipci 25, gips-fibră 12,5",
  floor: "pardoseală 25 cm: OSB 22, grinzi 200 + vată minerală, placă DHF 15 bandată, plasă anti-rozătoare",
  roof: `acoperiș plat: EPDM 1,14, PIR ${MVP_ROOF_PIR_MM}, barieră de vapori, OSB 18 în pantă, grinzi C24 80×120`,
} as const;
