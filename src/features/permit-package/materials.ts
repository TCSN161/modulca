/**
 * Listă de materiale (P2 written part 4): estimated quantities from the
 * project geometry, names from the app's price list (pricing/fallback-prices)
 * where an item exists there, plus the support items of the foundation
 * variant. Each line has a column for the declaration of performance (DoP,
 * Reg. UE 305/2011): the harmonised standard to look for and a blank for the
 * supplier's DoP number. Draft quantities and layer choices — to be checked
 * by the architect / engineer (R7 build-ups, 15 Jan 2027).
 */
import { FALLBACK_PRICES } from "@/features/pricing/fallback-prices";
import type { ModuleConfig, WallSide } from "@/features/design/store";
import { heightSpec } from "@/features/design/annex/moduleHeight";
import { buildUp, openings, supports } from "./drawings/geometry";
import { MODULE_EXT_M, MODULE_INT_M } from "./projectData";
import type { ProjectData } from "./types";

export type MaterialGroup = "fundare" | "structura" | "anvelopa" | "acoperis" | "tamplarie" | "finisaje" | "instalatii" | "prinderi";

export const GROUP_RO: Record<MaterialGroup, string> = {
  fundare: "Reazeme / fundare",
  structura: "Structură din lemn",
  anvelopa: "Anvelopă (izolație, folii, placare exterioară)",
  acoperis: "Acoperiș",
  tamplarie: "Tâmplărie",
  finisaje: "Finisaje interioare",
  instalatii: "Instalație electrică",
  prinderi: "Prinderi și ancoraje",
};

export interface MaterialLine {
  group: MaterialGroup;
  nameRo: string;
  /** Spec / variant, e.g. "OSB/3, 18 mm". */
  spec: string;
  unit: string;
  quantity: number;
  /** Harmonised standard of the DoP (CE marking) — draft reference. */
  dopStandard: string;
  /** Price-list id when the item comes from pricing/fallback-prices. */
  priceId?: string;
}

const UNIT_RO: Record<string, string> = { m2: "m²", ml: "m", piece: "buc", set: "set", m3: "m³", roll: "rolă" };

/** Line from the app price list (Romanian name, unit) — the list keeps names without diacritics. */
function fromPrice(group: MaterialGroup, id: string, quantity: number, dopStandard: string, nameRo?: string, spec?: string): MaterialLine {
  const p = FALLBACK_PRICES.find((x) => x.id === id);
  return {
    group, priceId: id, dopStandard,
    nameRo: nameRo ?? p?.nameRo ?? id,
    spec: spec ?? "",
    unit: UNIT_RO[p?.unit ?? "piece"] ?? p?.unit ?? "buc",
    quantity,
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const SIDES: WallSide[] = ["north", "south", "east", "west"];

/** Exterior wall sides (no neighbouring module) and the openings on them. */
function envelope(modules: ModuleConfig[], project: Pick<ProjectData, "heightVariant" | "foundation">) {
  const at = new Set(modules.map((m) => `${m.row},${m.col}`));
  const step: Record<WallSide, [number, number]> = { north: [-1, 0], south: [1, 0], east: [0, 1], west: [0, -1] };
  let sides = 0;
  for (const m of modules) for (const s of SIDES) {
    const [dr, dc] = step[s];
    if (!at.has(`${m.row + dr},${m.col + dc}`)) sides++;
  }
  const ops = SIDES.flatMap((s) => openings(modules, s, project));
  const b = buildUp(project);
  const wallH = b.total - b.groundGap;
  const gross = sides * MODULE_EXT_M * wallH;
  const openArea = ops.reduce((a, o) => a + o.width * (o.head - o.sill), 0);
  return {
    sides, wallH, gross, net: gross - openArea,
    windows: ops.filter((o) => o.kind === "window").length,
    doors: ops.filter((o) => o.kind === "door").length,
  };
}

export function materialList(modules: ModuleConfig[], project: ProjectData): MaterialLine[] {
  const n = Math.max(1, modules.length);
  const env = envelope(modules, project);
  const floor = n * MODULE_EXT_M * MODULE_EXT_M;
  const usable = n * MODULE_INT_M * MODULE_INT_M;
  const innerWalls = r1(env.sides * MODULE_INT_M * project.clearHeightM - (env.gross - env.net));
  const sup = supports(modules, project.foundation).length;
  const out: MaterialLine[] = [];

  // ── Reazeme / fundare (varianta a / b / c) ──
  if (project.foundation === "pads") {
    out.push({ group: "fundare", nameRo: "Placă prefabricată din beton", spec: "40×40×10 cm, așezată fără mortar", unit: "buc", quantity: sup, dopStandard: "EN 1339 / EN 13369" });
    out.push({ group: "fundare", nameRo: "Pietriș sort 16–32 mm, compactat", spec: "pat 10 cm sub fiecare placă", unit: "m³", quantity: r1(sup * 0.5 * 0.5 * 0.1 + 0.05), dopStandard: "EN 13242" });
  } else if (project.foundation === "screw-piles") {
    out.push({ group: "fundare", nameRo: "Pilot metalic înșurubat, zincat", spec: "Ø76 mm, L 1,0–1,5 m, placă de capăt 15×15 cm", unit: "buc", quantity: sup, dopStandard: "ETA / evaluare tehnică (fără standard armonizat)" });
  } else {
    const raft = r1(((project.gridCols * MODULE_EXT_M + 0.2) * (project.gridRows * MODULE_EXT_M + 0.2)));
    out.push({ group: "fundare", nameRo: "Beton C20/25 pentru radier", spec: "radier 15 cm", unit: "m³", quantity: r1(raft * 0.15), dopStandard: "EN 206 (certificat de conformitate)" });
    out.push({ group: "fundare", nameRo: "Plasă sudată din oțel", spec: "Ø6 / 15×15 cm", unit: "m²", quantity: raft, dopStandard: "SR 438 / EN 10080" });
    out.push({ group: "fundare", nameRo: "Pietriș compactat + folie PE", spec: "pat 15 cm", unit: "m³", quantity: r1(raft * 0.15), dopStandard: "EN 13242" });
  }

  // ── Structură ──
  out.push(fromPrice("structura", "str-timber-frame", r1(env.gross + 2 * floor), "EN 14081-1 (C24)", "Cadre din lemn de construcție C24", "pereți 25 cm, casetă pardoseală, grinzi acoperiș"));
  out.push(fromPrice("structura", "str-osb-18", r1(env.gross + 2 * floor), "EN 13986 (OSB/3)", "Plăci OSB/3 18 mm", "contravântuire pereți, pardoseală, acoperiș"));

  // ── Anvelopă ──
  const insul = r1(env.net + 2 * floor);
  out.push(fromPrice("anvelopa", "ins-mineral-wool-200", insul, "EN 13162", "Vată minerală", "grosime de ciornă: pereți / pardoseală / acoperiș"));
  out.push(fromPrice("anvelopa", "fast-vapour-barrier", insul, "EN 13984", "Barieră de vapori", "spre interior"));
  out.push(fromPrice("anvelopa", "fast-wind-barrier", r1(env.net), "EN 13859-2", "Folie anticondens / antivânt", "spre exterior, difuzie deschisă"));
  out.push(fromPrice("anvelopa", "ext-wood-cladding", r1(env.net * 1.1), "EN 14915", "Lambriu exterior din lemn tratat", project.claddingRo));

  // ── Acoperiș ──
  const perim = 2 * (project.gridCols + project.gridRows) * MODULE_EXT_M;
  out.push(fromPrice("acoperis", "roof-flat-epdm", r1(floor * 1.15), "EN 13956", "Membrană EPDM", "1,2 mm, cu întoarceri la atic"));
  out.push({ group: "acoperis", nameRo: "Șorț și atic din tablă", spec: "tablă zincată vopsită", unit: "m", quantity: r1(perim), dopStandard: "EN 14782" });
  out.push({ group: "acoperis", nameRo: "Jgheab + burlan", spec: "Ø80 mm", unit: "m", quantity: r1(project.gridCols * MODULE_EXT_M + env.wallH + 0.5), dopStandard: "EN 612" });

  // ── Tâmplărie ──
  if (env.windows) out.push(fromPrice("tamplarie", "win-pvc-double", env.windows, "EN 14351-1", "Fereastră termoizolantă", "120 cm lățime, geam dublu"));
  if (env.doors) out.push(fromPrice("tamplarie", "door-exterior-wood", env.doors, "EN 14351-1", "Ușă exterioară din lemn", `90 cm lățime, înălțime ${Math.round(heightSpec(project.heightVariant).doorM * 100)} cm`));

  // ── Finisaje ──
  out.push(fromPrice("finisaje", "floor-vinyl-lvt", r1(usable), "EN 14041", "Pardoseală vinilică LVT", "pe OSB"));
  out.push(fromPrice("finisaje", "wall-wood-panel", r1(Math.max(0, innerWalls) + usable), "EN 14915 / EN 13986", "Placare interioară (lambriu / OSB)", "pereți și tavan"));

  // ── Instalație electrică ──
  if (project.electrical) {
    out.push(fromPrice("instalatii", "elec-cable-3x2.5", 25 + 10 * n, "EN 50575 (CPR, clasa de reacție la foc)", "Cablu 3×2,5 mm²", "de la tabloul locuinței, în tub de protecție"));
    out.push(fromPrice("instalatii", "elec-rcd-breaker", 1, "— (Directiva joasă tensiune, declarație UE)", "Întrerupător automat cu protecție diferențială", "30 mA, 16 A"));
    out.push(fromPrice("instalatii", "elec-socket", 3 * n, "— (declarație UE de conformitate)", "Priză cu împământare", "îngropată, 16 A"));
    out.push(fromPrice("instalatii", "elec-switch", n, "— (declarație UE de conformitate)", "Întrerupător", "simplu, îngropat"));
    out.push(fromPrice("instalatii", "elec-led-panel", n, "— (declarație UE de conformitate)", "Corp de iluminat LED", "interior, IP44 lângă ușă"));
  }

  // ── Prinderi ──
  out.push(fromPrice("prinderi", "fast-brackets-set", 2 * n, "EN 14545", "Colțari și plăci metalice zincate", "prindere modul–reazem și modul–modul"));
  out.push(fromPrice("prinderi", "fast-screws-box", 4 * n, "EN 14592", "Șuruburi pentru lemn, zincate", "4,5×60 mm, cutie 200 buc"));
  out.push({ group: "prinderi", nameRo: "Ancoră de pământ înșurubată (la nevoie)", spec: "ancorare la vânt, după calcul", unit: "buc", quantity: 4 * n, dopStandard: "ETA (de confirmat de inginer)" });

  return out;
}

/** Quantity in Romanian format: integers plain, else one decimal with a comma. */
export const roQty = (q: number) => (Number.isInteger(q) ? String(q) : q.toFixed(1).replace(".", ","));
