/**
 * 5.19 — E1 annex add-ons as data (W50): porch / terrace, facades, glazing,
 * lighting. No prices here (repo is public; the price structure is session
 * 4.08's, the amounts are private). No UI yet: the configurator and the P2
 * package read this list when they offer add-ons.
 *
 * `routeNote` marks the add-ons that can change the permit route
 * (R9 `docs/research/2026-12-07-R9-annex-uses-per-route.md` §3, open points ❓4 / ❓6 / ❓11).
 * `model3d` says what the viewer needs to show it (Chat 3; missing ones are in the 5.19 hand-over).
 */
import type { LocalText } from "../rules/types";
import type { AnnexKind } from "./annexTypes";

export type AddonCategory = "outside" | "facade" | "glazing" | "lighting";

export interface AnnexAddon {
  id: string;
  category: AddonCategory;
  label: LocalText;
  about: LocalText;
  /** Annex kinds it fits; "all" = every type with a module. */
  appliesTo: AnnexKind[] | "all";
  /** Choices inside the add-on (finish, colour). */
  options?: { id: string; label: LocalText }[];
  /** When the add-on can change the permit route (R9 §3). */
  routeNote?: LocalText;
  /** What the 3D viewer needs (material, model). */
  model3d: string;
}

/** Closed annexes with a door (a porch makes sense in front of it). */
const WITH_DOOR: AnnexKind[] = ["sauna", "shed-workshop", "garden-office", "artist-studio"];
/** Annexes people stay in, where a glass wall or sliding door is useful. */
const STAY_IN: AnnexKind[] = ["garden-office", "artist-studio", "garden-lounge", "summer-kitchen"];

const TIMBER_COLOURS = [
  { id: "natural", label: { ro: "natur", en: "natural", nl: "naturel" } },
  { id: "grey", label: { ro: "gri (lazură)", en: "grey (stain)", nl: "grijs (beits)" } },
  { id: "black", label: { ro: "negru (lazură)", en: "black (stain)", nl: "zwart (beits)" } },
];

export const ANNEX_ADDONS: AnnexAddon[] = [
  // ─── Outside ───────────────────────────────────────────────────────
  {
    id: "covered-porch",
    category: "outside",
    label: { ro: "Prispă acoperită la intrare", en: "Covered porch at the entrance", nl: "Overdekte veranda bij de ingang" },
    about: {
      ro: "Acoperiș plat prelungit peste ușă, pe stâlpi de lemn, cu pardoseală din dulapi.",
      en: "Flat roof extended over the door on timber posts, with a plank floor.",
      nl: "Plat dak doorgetrokken boven de deur op houten palen, met een plankenvloer.",
    },
    appliesTo: WITH_DOOR,
    routeNote: {
      ro: "Suprafața acoperită se poate aduna la cele 20 mp: cu două module, pragul fără formalități poate cădea (de confirmat).",
      en: "The roofed area may count towards the 20 m²: with two modules, the no-formalities threshold can be exceeded (to be confirmed).",
      nl: "Het overdekte oppervlak kan meetellen voor de 20 m²: met twee modules kan de grens zonder formaliteiten overschreden worden (te bevestigen).",
    },
    model3d: "porch roof + 2 posts + deck, parametric to the module width",
  },
  {
    id: "terrace-pergola",
    category: "outside",
    label: { ro: "Terasă / pergolă demontabilă alături", en: "Demountable terrace / pergola alongside", nl: "Demonteerbaar terras / pergola ernaast" },
    about: {
      ro: "Platformă din lemn lângă modul, opțional cu pergolă deschisă (fără acoperiș fix).",
      en: "Timber deck next to the module, optionally with an open pergola (no fixed roof).",
      nl: "Houten terras naast de module, eventueel met een open pergola (geen vast dak).",
    },
    appliesTo: "all",
    routeNote: {
      ro: "Demontabilă și fără acoperiș fix intră de regulă la terase / pergole fără formalități (art. 299 alin. (2) lit. b) pct. 4); cu acoperiș fix devine terasă acoperită (de confirmat).",
      en: "Demountable and without a fixed roof it usually falls under terraces / pergolas with no formalities (art. 299 (2) b) 4); with a fixed roof it becomes a covered terrace (to be confirmed).",
      nl: "Demonteerbaar en zonder vast dak valt het meestal onder terrassen / pergola's zonder formaliteiten (art. 299 lid (2) b) 4); met een vast dak wordt het een overdekt terras (te bevestigen).",
    },
    model3d: "deck 3 × 3 m + pergola frame (slats)",
  },
  // ─── Facade ────────────────────────────────────────────────────────
  {
    id: "facade-vertical-timber",
    category: "facade",
    label: { ro: "Lambriu vertical din lemn", en: "Vertical timber cladding", nl: "Verticale houten gevelbekleding" },
    about: {
      ro: "Scânduri verticale pe șipci, fațadă ventilată (stratul exterior al peretelui de 25 cm).",
      en: "Vertical boards on battens, ventilated facade (outer layer of the 25 cm wall).",
      nl: "Verticale planken op latten, geventileerde gevel (buitenlaag van de wand van 25 cm).",
    },
    appliesTo: "all",
    options: TIMBER_COLOURS,
    model3d: "facade material: vertical boards (texture + normal map)",
  },
  {
    id: "facade-thermowood",
    category: "facade",
    label: { ro: "Lemn tratat termic", en: "Thermally modified timber", nl: "Thermisch gemodificeerd hout" },
    about: {
      ro: "Lemn tratat termic, mai stabil și mai durabil afară; capătă patină gri dacă nu e tratat.",
      en: "Thermally modified timber, more stable and durable outdoors; turns silver-grey if left untreated.",
      nl: "Thermisch gemodificeerd hout, stabieler en duurzamer buiten; vergrijst als het onbehandeld blijft.",
    },
    appliesTo: "all",
    options: TIMBER_COLOURS,
    model3d: "facade material: thermowood boards (texture + normal map)",
  },
  {
    id: "facade-metal",
    category: "facade",
    label: { ro: "Tablă fălțuită", en: "Standing-seam metal", nl: "Felsplaat (metaal)" },
    about: {
      ro: "Tablă cu fălțuire verticală, pe același sistem de șipci.",
      en: "Vertical standing-seam metal sheet, on the same batten system.",
      nl: "Verticale felsplaat, op hetzelfde lattensysteem.",
    },
    appliesTo: "all",
    options: [
      { id: "anthracite", label: { ro: "antracit", en: "anthracite", nl: "antraciet" } },
      { id: "black", label: { ro: "negru", en: "black", nl: "zwart" } },
      { id: "white", label: { ro: "alb", en: "white", nl: "wit" } },
    ],
    model3d: "facade material: standing seam (texture + normal map)",
  },
  // ─── Glazing ───────────────────────────────────────────────────────
  {
    id: "panoramic-glazing",
    category: "glazing",
    label: { ro: "Vitrare panoramică", en: "Panoramic glazing", nl: "Panoramische beglazing" },
    about: {
      ro: "Un perete de sticlă cât tot cadrul, aliniat la șipcile panoului.",
      en: "A glass wall the size of the whole frame, aligned to the panel battens.",
      nl: "Een glazen wand zo groot als het hele frame, uitgelijnd op de latten van het paneel.",
    },
    appliesTo: STAY_IN,
    routeNote: {
      ro: "Ferestrele spre vecin cer distanțe față de limită (Cod civil); un lounge închis cu sticlă devine cameră (de confirmat).",
      en: "Windows facing a neighbour need boundary distances (Civil Code); a lounge closed with glass becomes a room (to be confirmed).",
      nl: "Ramen naar de buren vragen afstanden tot de perceelgrens (Burgerlijk Wetboek); een lounge die met glas wordt gesloten, wordt een kamer (te bevestigen).",
    },
    model3d: "wall type: full-frame glass (exists in the viewer as a window wall; frame profile to check)",
  },
  {
    id: "sliding-doors",
    category: "glazing",
    label: { ro: "Uși glisante", en: "Sliding doors", nl: "Schuifdeuren" },
    about: {
      ro: "Ușă glisantă din sticlă în locul ușii simple, pe latura de intrare.",
      en: "A glass sliding door instead of the single door, on the entrance side.",
      nl: "Een glazen schuifdeur in plaats van de enkele deur, aan de ingangszijde.",
    },
    appliesTo: STAY_IN,
    model3d: "wall type: sliding glass door (2 leaves, one fixed)",
  },
  // ─── Lighting ──────────────────────────────────────────────────────
  {
    id: "exterior-lights",
    category: "lighting",
    label: { ro: "Aplice exterioare", en: "Outdoor wall lights", nl: "Buitenwandlampen" },
    about: {
      ro: "Două aplice pe fațadă, lângă intrare, cu cablul prin perete.",
      en: "Two wall lights on the facade by the entrance, wired through the wall.",
      nl: "Twee wandlampen op de gevel bij de ingang, bekabeld door de wand.",
    },
    appliesTo: "all",
    model3d: "wall light (small model) + light source",
  },
  {
    id: "led-strip",
    category: "lighting",
    label: { ro: "Bandă LED interioară", en: "Indoor LED strip", nl: "Led-strip binnen" },
    about: {
      ro: "Bandă LED pe conturul tavanului, cu alimentare în perete.",
      en: "LED strip along the ceiling edge, powered from the wall.",
      nl: "Led-strip langs de plafondrand, gevoed vanuit de wand.",
    },
    appliesTo: ["sauna", "shed-workshop", "garden-office", "artist-studio", "garden-lounge", "summer-kitchen"],
    model3d: "emissive line along the ceiling (no model)",
  },
];

export const ADDON_CATEGORY_TEXT: Record<AddonCategory, LocalText> = {
  outside: { ro: "Exterior", en: "Outside", nl: "Buiten" },
  facade: { ro: "Fațadă", en: "Facade", nl: "Gevel" },
  glazing: { ro: "Vitraj și uși", en: "Glazing and doors", nl: "Beglazing en deuren" },
  lighting: { ro: "Iluminat", en: "Lighting", nl: "Verlichting" },
};

/** Add-ons that fit an annex kind ("other" gets the ones for every type). */
export function addonsFor(kind: AnnexKind): AnnexAddon[] {
  return ANNEX_ADDONS.filter((a) => a.appliesTo === "all" || a.appliesTo.includes(kind));
}
