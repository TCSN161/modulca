/**
 * 5.12 — first product "Anexă / extindere < 20 m²" (Costin, 30 Nov 2026).
 *
 * The annex catalogue: the functions that ship now (room types with
 * presets in `annexLayouts.ts`, listed in MODULE_TYPES so the palette offers
 * them) and the stubs that are "coming soon" (hidden from the palette, shown
 * only as options of the permit-route question).
 *
 * Sources: B0 `docs/research/2026-12-02-B0-real-furniture-sources.md` §0–§1
 * (sizes, sauna cabin, grill outside the roof, garage 2 modules),
 * R3 `docs/research/2026-11-30-R3-annex-permits.md` §2 (permit matrix),
 * R7 `docs/research/2026-11-30-R7-module-build-ups.md` §4/§11 (tiers, low module).
 * 5.19 (E1, W50): artist studio and garden lounge, price group A/B/C and the
 * likely permit route per use from R9 `docs/research/2026-12-07-R9-annex-uses-per-route.md`.
 * No prices here: they are decided privately (repo is public).
 */
import type { LocalText } from "../rules/types";

/** Annex function as the permit route sees it (R3 §2 rows). */
export type AnnexKind =
  | "terrace-pergola"
  | "gazebo"
  | "summer-kitchen"
  | "sauna"
  | "shed-workshop"
  | "garden-office"
  | "artist-studio"
  | "garden-lounge"
  | "bathroom"
  | "technical"
  | "garage"
  | "gym"
  | "other";

/**
 * Price group for the P2 package (session 4.08 sets the amounts privately):
 * A = open / simple, B = closed and equipped, C = with installations (water, power for a heater).
 */
export type AnnexGroup = "A" | "B" | "C";

/** Permit route codes of R9 §1: F1 / F2 no formalities, N1 notification, AC building permit. */
export type PermitCode = "F1" | "F2" | "N1" | "AC";

/**
 * R9 §2: the best route this use can reach with our module, for a detached annex
 * next to a single-family house, rural, ≤ 20 m², outside protected zones
 * (column "Light" when the low module suits the use, else "Bigger").
 * `sure` = the law names the use (✅); otherwise "likely route, to be confirmed" (🟡 / ❓).
 */
export interface LikelyRoute {
  route: PermitCode;
  sure: boolean;
  /** R9 §4 open points behind the doubt. */
  open?: number[];
}

export interface AnnexType {
  /** Annex function id (permit question value). */
  kind: AnnexKind;
  /** Room type id used by the configurator (MODULE_TYPES / layouts), when it has one. */
  roomType?: string;
  label: LocalText;
  /**
   * No room type of its own, but a ready model opens as a project: slug for startUse.ts findStartModel.
   * The calculator still leaves the "soon" kinds out.
   */
  model?: string;
  /** active = presets ship now; soon = stub, hidden from the palette. */
  status: "active" | "soon";
  /** R7 §11 thermal tier(s). */
  tier: string;
  /** Can it use the low ≤ 2.5 m module (about 1.90 m clear inside)? */
  lowModuleOk: boolean;
  /** Why it is a stub / what limits it (B0 findings). */
  note?: LocalText;
  /** Price group (P2 package); "other" has none. */
  group?: AnnexGroup;
  /** R9 likely route; "other" has none (the urbanism certificate decides). */
  likelyRoute?: LikelyRoute;
}

export const ANNEX_TYPES: AnnexType[] = [
  {
    kind: "gazebo", roomType: "gazebo", status: "active", tier: "T1", lowModuleOk: true,
    group: "A", likelyRoute: { route: "F1", sure: false, open: [3] },
    label: { ro: "Foișor / terasă acoperită", en: "Gazebo / covered terrace", nl: "Prieel / overdekt terras" },
  },
  {
    kind: "summer-kitchen", roomType: "summer-kitchen", status: "active", tier: "T1–T2", lowModuleOk: true,
    group: "C", likelyRoute: { route: "F1", sure: true },
    label: { ro: "Bucătărie de vară", en: "Summer kitchen", nl: "Zomerkeuken" },
    note: {
      ro: "Grătarul stă în afara acoperișului, la cel puțin 61 cm de materiale combustibile (B0).",
      en: "The grill stands outside the roof line, at least 61 cm from combustibles (B0).",
      nl: "De barbecue staat buiten de dakrand, minstens 61 cm van brandbare materialen (B0).",
    },
  },
  {
    kind: "sauna", roomType: "sauna", status: "active", tier: "T3", lowModuleOk: false,
    group: "C", likelyRoute: { route: "N1", sure: false, open: [1, 7] },
    label: { ro: "Saună", en: "Sauna", nl: "Sauna" },
    note: {
      ro: "Cabină compartimentată în modul (~7–8 m³) pentru un încălzitor de 6 kW; camera ≥ 2,0 m înălțime, deci nu în modulul jos.",
      en: "A partitioned cabin inside the module (~7–8 m³) for a 6 kW heater; room ≥ 2.0 m high, so not in the low module.",
      nl: "Een afgescheiden cabine in de module (~7–8 m³) voor een kachel van 6 kW; ruimte ≥ 2,0 m hoog, dus niet in de lage module.",
    },
  },
  {
    // a shed is named by the law; a workshop / craft room relies on "and the like" (R9 ❓1)
    kind: "shed-workshop", roomType: "workshop", status: "active", tier: "T1–T2", lowModuleOk: true,
    group: "A", likelyRoute: { route: "F1", sure: false, open: [1] },
    label: { ro: "Magazie / atelier", en: "Shed / workshop", nl: "Schuur / werkplaats" },
  },
  {
    kind: "garden-office", roomType: "garden-office", status: "active", tier: "T3–T4", lowModuleOk: false,
    group: "B", likelyRoute: { route: "N1", sure: false, open: [1, 10] },
    label: { ro: "Birou de grădină", en: "Garden office", nl: "Tuinkantoor" },
    note: {
      ro: "Pentru lucru zilnic recomandăm modulul mediu sau înalt (înălțime confortabilă).",
      en: "For daily work we recommend the medium or tall module (comfortable height).",
      nl: "Voor dagelijks werk raden we de middelhoge of hoge module aan (comfortabele hoogte).",
    },
  },
  {
    kind: "artist-studio", roomType: "artist-studio", status: "active", tier: "T3–T4", lowModuleOk: false,
    group: "B", likelyRoute: { route: "N1", sure: false, open: [1, 10] },
    label: { ro: "Atelier de artist", en: "Artist studio", nl: "Kunstenaarsatelier" },
    note: {
      ro: "Lumină de nord și înălțime pentru șevalet: modulul mediu sau înalt. Luminatorul vine mai târziu.",
      en: "North light and height for the easel: the medium or tall module. A skylight comes later.",
      nl: "Noorderlicht en hoogte voor de ezel: de middelhoge of hoge module. Een dakraam volgt later.",
    },
  },
  {
    kind: "garden-lounge", roomType: "garden-lounge", status: "active", tier: "T1–T2", lowModuleOk: true,
    group: "A", likelyRoute: { route: "F1", sure: false, open: [1] },
    label: { ro: "Lounge de grădină", en: "Garden lounge", nl: "Tuinlounge" },
    note: {
      ro: "Deschis în față, ca o terasă acoperită. Închis cu vitraj devine cameră: alt traseu, de confirmat.",
      en: "Open at the front, like a covered terrace. Closed with glazing it becomes a room: another route, to be confirmed.",
      nl: "Open aan de voorkant, als een overdekt terras. Dicht met glas wordt het een kamer: een andere route, te bevestigen.",
    },
  },
  // Coming soon (stubs). The terrace/pergola and "other" rows exist only for the permit question.
  {
    kind: "bathroom", model: "garden-bathroom", status: "soon", tier: "T3", lowModuleOk: false,
    group: "C", likelyRoute: { route: "N1", sure: true },
    label: { ro: "Baie", en: "Bathroom", nl: "Badkamer" },
  },
  {
    kind: "technical", model: "technical-room", status: "soon", tier: "T2–T3", lowModuleOk: true,
    group: "C", likelyRoute: { route: "N1", sure: false, open: [1] },
    label: { ro: "Spațiu tehnic", en: "Technical room", nl: "Technische ruimte" },
  },
  {
    kind: "garage", model: "carport", status: "soon", tier: "T1–T2", lowModuleOk: false,
    group: "B", likelyRoute: { route: "N1", sure: true },
    label: { ro: "Garaj / adăpost auto", en: "Garage / carport", nl: "Garage / carport" },
    note: {
      ro: "Adăpost deschis, 2 module pentru o mașină. Un garaj închis cere 4 module (33 m²): într-un interior de 2,5 m nu se deschide ușa mașinii.",
      en: "Open shelter, 2 modules for one car. A closed garage needs 4 modules (33 m²): a 2.5 m interior leaves no room to open the car door.",
      nl: "Open overkapping, 2 modules voor één auto. Een dichte garage vraagt 4 modules (33 m²): 2,5 m binnen laat geen ruimte om het portier te openen.",
    },
  },
  {
    kind: "gym", model: "home-gym", status: "soon", tier: "T3", lowModuleOk: false,
    group: "B", likelyRoute: { route: "N1", sure: false, open: [1] },
    label: { ro: "Sală de sport privată", en: "Private gym", nl: "Privé-fitnessruimte" },
    note: {
      ro: "Aparatul de vâslit (274 cm în uz) și haltera nu încap drept într-un modul: 2 module.",
      en: "A rowing machine (274 cm in use) and a barbell do not fit straight in one module: 2 modules.",
      nl: "Een roeimachine (274 cm in gebruik) en een halter passen niet recht in één module: 2 modules.",
    },
  },
  {
    kind: "terrace-pergola", status: "active", tier: "T1", lowModuleOk: true,
    group: "A", likelyRoute: { route: "F2", sure: true, open: [11] },
    label: { ro: "Terasă / pergolă demontabilă", en: "Demountable terrace / pergola", nl: "Demonteerbaar terras / pergola" },
  },
  {
    kind: "other", status: "active", tier: "—", lowModuleOk: true,
    label: { ro: "Altă anexă", en: "Other annex", nl: "Ander bijgebouw" },
  },
];

export const SOON_TEXT: LocalText = { ro: "în curând", en: "coming soon", nl: "binnenkort" };

/** Room types (configurator) that are annexes. */
export const ANNEX_ROOM_TYPES = ANNEX_TYPES.filter((a) => a.roomType).map((a) => a.roomType as string);

export function annexKindForRoomType(roomType: string): AnnexKind | undefined {
  return ANNEX_TYPES.find((a) => a.roomType === roomType)?.kind;
}

/** What a module is for, when its furniture says more than its room type. */
const KIND_BY_PRESET: Record<string, AnnexKind> = { "workshop/technical": "technical", "gazebo/carport": "garage", "gazebo/carport-rear": "garage" };

/** The annex function of one module; a room that is not an annex room type has none. */
export function annexKindOf(m: { moduleType: string; layoutPreset?: string }): AnnexKind | undefined {
  return KIND_BY_PRESET[`${m.moduleType}/${m.layoutPreset}`] ?? annexKindForRoomType(m.moduleType);
}

/** A building with bathrooms only cannot be a house: it is a garden bathroom. */
export const isGardenBathroom = (modules: { moduleType: string }[]): boolean => modules.length > 0 && modules.every((m) => m.moduleType === "bathroom");

export function annexType(kind: AnnexKind): AnnexType | undefined {
  return ANNEX_TYPES.find((a) => a.kind === kind);
}

/**
 * Smart-default exterior walls for annex room types (store.ts
 * computeWallConfigs). Sides not listed keep "solid". Chosen so the presets
 * in annexLayouts.ts fit (needsSolidWall) and B0 holds:
 * gazebo = open on every exterior side (like the terrace);
 * summer kitchen = open front (south), counters on solid N/E/W walls;
 * sauna, workshop = door south, solid elsewhere (no window by default);
 * garden office = door south, windows east + west, desk on the solid north wall;
 * artist studio (5.19) = door south, north light (window north), solid east / west;
 * garden lounge (5.19) = open front (south) like the summer kitchen, solid N/E/W.
 */
export type ExteriorWall = "door" | "window" | "none";
export const ANNEX_DEFAULT_WALLS: Record<string, "open" | Partial<Record<"north" | "south" | "east" | "west", ExteriorWall>>> = {
  gazebo: "open",
  "summer-kitchen": { south: "none" },
  sauna: { south: "door" },
  workshop: { south: "door" },
  "garden-office": { south: "door", east: "window", west: "window" },
  "artist-studio": { south: "door", north: "window" },
  "garden-lounge": { south: "none" },
  // not an annex (never in ANNEX_TYPES): the hatch is drawn as the south window, the staff door is behind
  kiosk: { south: "window", north: "door" },
  // not an annex either: customers come in from the street, shelves on the solid walls (shopLayouts.ts)
  "small-shop": { south: "door", east: "window" },
  // barber, yoga, photo studio, pet grooming (serviceLayouts.ts)
  "service-room": { south: "door", east: "window" },
};

/**
 * Furniture labels → the B0 / 3.15 model type that will replace the
 * placeholder (session 3.15 owns furnitureVariants.ts and public/models/real/).
 * Until a GLB lands, furniturePlaceholders.ts draws a sized primitive.
 */
export const ANNEX_LABEL_TAGS: Record<string, string> = {
  "sauna bench": "sauna-bench",
  "sauna heater": "sauna-heater",
  "kitchen counter": "kitchen-counter",
  "sink cabinet": "kitchen-counter",
  "gas grill": "grill",
  workbench: "workbench",
  "steel shelving": "shelving",
  "wood shelving": "shelving",
  "office desk": "desk",
  "office chair": "office-chair",
  // 5.19 E1 (no model yet: listed for Chat 3 in the 5.19 hand-over)
  easel: "easel",
};
