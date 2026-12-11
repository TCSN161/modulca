/**
 * Listă de materiale (P2 written part 4): estimated quantities from the
 * project geometry, names from the app's price list (pricing/fallback-prices)
 * where an item exists there, plus the support items of the foundation
 * variant. Each line has a column for the declaration of performance (DoP,
 * Reg. UE 305/2011): the harmonised standard to look for and a blank for the
 * supplier's DoP number. Draft quantities and layer choices — to be checked
 * by the architect / engineer. 5.23: layers from R10 (supplier documentation,
 * §9 missing lines), orientative until the engineer checks them (Jan 2027).
 */
import { FALLBACK_PRICES } from "@/features/pricing/fallback-prices";
import type { ModuleConfig, WallSide } from "@/features/design/store";
import { heightSpec } from "@/features/design/annex/moduleHeight";
import { MVP_ROOF_PIR_MM } from "@/features/design/specs/tierBuildUps";
import { buildUp, downpipeCount, entranceSteps, openings, supports } from "./drawings/geometry";
import { MODULE_EXT_M, MODULE_INT_M } from "./projectData";
import type { ProjectData } from "./types";
import { rowLength } from "@/features/design/sharedWalls";
import { sunkBaseLines, sunkDoorLines } from "./sunkMaterials";
import { electricalQuantities } from "./electrical";

export type MaterialGroup = "fundare" | "structura" | "anvelopa" | "acoperis" | "tamplarie" | "finisaje" | "instalatii" | "prinderi";

export const GROUP_RO: Record<MaterialGroup, string> = {
  fundare: "Reazeme / fundare",
  structura: "Structură din lemn",
  anvelopa: "Anvelopă pereți și pardoseală (termoizolație vată minerală, folii, placare exterioară)",
  acoperis: "Acoperiș (termoizolație PIR, hidroizolație, ape pluviale)",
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

/** 5.30: `o.feederM` = feeder length from the site plan (electrical.ts feederLength); default 20 m. */
export function materialList(modules: ModuleConfig[], project: ProjectData, o: { feederM?: number } = {}): MaterialLine[] {
  const n = Math.max(1, modules.length);
  const env = envelope(modules, project);
  const floor = n * MODULE_EXT_M * MODULE_EXT_M;
  const usable = n * MODULE_INT_M * MODULE_INT_M;
  const innerFace = Math.max(0, r1(env.sides * MODULE_INT_M * project.clearHeightM - (env.gross - env.net)));
  const sup = supports(modules, project.foundation).length;
  const out: MaterialLine[] = [];

  // ── Reazeme / fundare (varianta a / b / c; 5.28: cuva drenată a modulului jos îngropat) ──
  const sunk = buildUp(project).sunk;
  if (sunk) {
    out.push(...sunkBaseLines(project, sup));
  } else if (project.foundation === "pads") {
    out.push({ group: "fundare", nameRo: "Reazem reglabil (plot din plastic / oțel zincat sau lemn clasa 4)", spec: "≈ 15 cm, reglabil, pe plăcuță EPDM / DPC", unit: "buc", quantity: sup, dopStandard: "— (fișă tehnică); lemn: EN 350 / EN 335 clasa 4" });
    out.push({ group: "fundare", nameRo: "Plăcuță EPDM / DPC sub reazem", spec: "30 × 30 cm", unit: "buc", quantity: sup, dopStandard: "EN 13967" });
    out.push({ group: "fundare", nameRo: "Pietriș sort 16–32 mm, compactat", spec: "pat 10 cm sub fiecare placă", unit: "m³", quantity: r1(sup * 0.5 * 0.5 * 0.1 + 0.05), dopStandard: "EN 13242" });
  } else if (project.foundation === "screw-piles") {
    out.push({ group: "fundare", nameRo: "Pilot metalic înșurubat, zincat", spec: "Ø76 mm, L 1,0–1,5 m, placă de capăt 15×15 cm", unit: "buc", quantity: sup, dopStandard: "ETA / evaluare tehnică (fără standard armonizat)" });
  } else {
    const raft = r1(((rowLength(project.gridCols) + 0.2) * (rowLength(project.gridRows) + 0.2)));
    out.push({ group: "fundare", nameRo: "Beton C20/25 pentru radier", spec: "radier 15 cm", unit: "m³", quantity: r1(raft * 0.15), dopStandard: "EN 206 (certificat de conformitate)" });
    out.push({ group: "fundare", nameRo: "Plasă sudată din oțel", spec: "Ø6 / 15×15 cm", unit: "m²", quantity: raft, dopStandard: "SR 438 / EN 10080" });
    out.push({ group: "fundare", nameRo: "Pietriș compactat + folie PE", spec: "pat 15 cm", unit: "m³", quantity: r1(raft * 0.15), dopStandard: "EN 13242" });
  }

  // ── Structură ──
  out.push(fromPrice("structura", "str-timber-frame", r1(env.gross + 2 * floor), "EN 14081-1 (C24)", "Cadre din lemn de construcție C24", "pereți 25 cm, casetă pardoseală, grinzi acoperiș"));
  // 5.23: OSB per thickness (R10 §3, §5, §6) — walls 12, floor 22, roof 18.
  out.push({ group: "structura", nameRo: "Plăci OSB/3 12 mm, îmbinări bandate", spec: "pereți, spre interior de cadru (contravântuire + etanșare)", unit: "m²", quantity: r1(env.net), dopStandard: "EN 13986 / EN 300 (OSB/3)" });
  out.push(fromPrice("structura", "str-osb-22", r1(floor), "EN 13986 / EN 300 (OSB/3)", "Plăci OSB/3 22 mm nut-feder", "pardoseală, îmbinări bandate"));
  out.push(fromPrice("structura", "str-osb-18", r1(floor), "EN 13986 / EN 300 (OSB/3)", "Plăci OSB/3 18 mm", "platelaj acoperiș, cu pantă"));
  // Battens 50×25 on both faces (service cavity inside, ventilated gap outside), at ~0.5 m.
  out.push({ group: "structura", nameRo: "Șipci din lemn 50×25 mm", spec: "pe ambele fețe: gol de instalații (interior) și strat ventilat (exterior), la ~50 cm", unit: "m", quantity: Math.ceil(((env.net + innerFace) / 0.5) * 1.1), dopStandard: "EN 14081-1" });

  // ── Anvelopă (R10 §3, §5) ──
  out.push(fromPrice("anvelopa", "ins-mineral-wool-100", r1(env.net), "EN 13162", "Vată minerală 100 mm", "pereți, între montanți"));
  out.push(fromPrice("anvelopa", "ins-mineral-wool-200", r1(floor), "EN 13162", "Vată minerală 200 mm", "casetă de pardoseală, între grinzi"));
  out.push({ group: "anvelopa", nameRo: "Placă de fibră de lemn pentru exterior", spec: "≈ 55–60 mm, continuă peste montanți, deschisă la vapori", unit: "m²", quantity: r1(env.net * 1.05), dopStandard: "EN 13171" });
  out.push(fromPrice("anvelopa", "fast-vapour-barrier", r1(env.net * 1.1), "EN 13984", "Membrană de control al vaporilor, sd variabil", "pereți, spre interior, bandată"));
  out.push({ group: "anvelopa", nameRo: "Membrană de fațadă rezistentă UV", spec: "pe fibra de lemn, sub lambriul cu rosturi deschise", unit: "m²", quantity: r1(env.net * 1.1), dopStandard: "EN 13859-2" });
  out.push({ group: "anvelopa", nameRo: "Placă DHF 15 mm sub pardoseală", spec: "etanșă la vânt, deschisă la vapori, îmbinări bandate", unit: "m²", quantity: r1(floor), dopStandard: "EN 13986 / EN 14964" });
  out.push({ group: "anvelopa", nameRo: "Plasă metalică anti-rozătoare", spec: "sub placa DHF, oțel zincat / inox", unit: "m²", quantity: r1(floor * 1.05), dopStandard: "— (fișă tehnică)" });
  out.push({ group: "anvelopa", nameRo: "Bandă de etanșare pentru OSB și membrane", spec: "rolă 25 m, din sistemul furnizorului membranei", unit: "rolă", quantity: Math.ceil((env.net + 2 * floor) / 25), dopStandard: "— (fișă tehnică, sistemul membranei)" });
  out.push(fromPrice("anvelopa", "ext-wood-cladding", r1(env.net * 1.1), "EN 14915", "Lambriu exterior din lemn tratat", project.claddingRo));

  // ── Acoperiș plat (R10 §6) ──
  const perim = 2 * (rowLength(project.gridCols) + rowLength(project.gridRows)); // 5.33e: 2.75 m pitch
  const pipes = downpipeCount(modules);
  out.push({ group: "acoperis", nameRo: "Barieră de vapori de terasă", spec: "pe platelaj, ridicată pe contur", unit: "m²", quantity: r1(floor * 1.15), dopStandard: "EN 13970 / EN 13984" });
  out.push({ group: "acoperis", nameRo: `Plăci PIR pentru terase ${MVP_ROOF_PIR_MM} mm`, spec: "lipite sau fixate mecanic; grosime de confirmat de inginer", unit: "m²", quantity: r1(floor), dopStandard: "EN 13165" });
  out.push(fromPrice("acoperis", "roof-flat-epdm", r1(floor * 1.15), "EN 13956", "Membrană EPDM", "1,14 mm, lipită, cu întoarceri la atic"));
  out.push({ group: "acoperis", nameRo: "Folie anticondens", spec: "pe aticul din lemn, sub șorțul de tablă", unit: "m²", quantity: r1(perim * 0.5), dopStandard: "EN 13859-1" });
  out.push({ group: "acoperis", nameRo: "Șorț și atic din tablă", spec: "tablă zincată vopsită", unit: "m", quantity: r1(perim), dopStandard: "EN 14782" });
  out.push({ group: "acoperis", nameRo: "Jgheab semirotund", spec: "Ø125 mm, pe latura de nord, cu cârlige", unit: "m", quantity: r1(rowLength(project.gridCols) + 0.2), dopStandard: "EN 612" });
  out.push({ group: "acoperis", nameRo: "Burlan cu cot de descărcare", spec: `Ø80 mm, ${pipes} buc.`, unit: "m", quantity: r1(pipes * (env.wallH + 0.5)), dopStandard: "EN 612" });

  // ── Tâmplărie ──
  if (env.doors && sunk) out.push(...sunkDoorLines(env.doors));
  if (env.doors && !sunk) {
    const st = entranceSteps(buildUp(project));
    out.push({ group: "tamplarie", nameRo: "Treaptă de intrare din lemn", spec: `1,20 × ${roQty(st.depth)} m, ${st.risers} contratrepte de ${Math.round(st.riser * 100)} cm, demontabilă`, unit: "buc", quantity: env.doors, dopStandard: "EN 14081-1 (lemn); fără marcaj pentru ansamblu" });
  }
  if (env.doors + env.windows) out.push({ group: "tamplarie", nameRo: "Ancadramente exterioare din lemn", spec: "uși și ferestre, 6 cm lățime", unit: "m", quantity: r1(env.doors * (2 * 1.9 + 1.1) + env.windows * (2 * 1.1 + 1.4)), dopStandard: "EN 14915" });
  if (env.windows) out.push(fromPrice("tamplarie", "win-pvc-double", env.windows, "EN 14351-1", "Fereastră termoizolantă", "120 cm lățime, geam dublu"));
  if (env.doors) out.push(fromPrice("tamplarie", "door-exterior-wood", env.doors, "EN 14351-1", "Ușă exterioară din lemn", `90 cm lățime, înălțime ${Math.round(heightSpec(project.heightVariant).doorM * 100)} cm`));

  // ── Finisaje ──
  out.push(fromPrice("finisaje", "floor-vinyl-lvt", r1(usable), "EN 14041", "Pardoseală vinilică LVT", "pe OSB"));
  out.push({ group: "finisaje", nameRo: "Placă gips-fibră 12,5 mm (sau lambriu)", spec: "pereți și tavan", unit: "m²", quantity: r1(innerFace + usable), dopStandard: "EN 15283-2 (lambriu: EN 14915)" });

  // ── Instalație electrică (5.30: same data as the IE-01 scheme, electrical.ts) ──
  if (project.electrical) {
    const q = electricalQuantities(modules, o.feederM);
    out.push(fromPrice("instalatii", "elec-cable-3x2.5", q.feederM + q.socketCableM, "EN 50575 (CPR, clasa de reacție la foc)", "Cablu 3×2,5 mm²", `alimentare din tabloul locuinței (${q.feederM} m, în tub de protecție) + circuitul de prize`));
    out.push(fromPrice("instalatii", "elec-cable-3x1.5", q.lightCableM, "EN 50575 (CPR, clasa de reacție la foc)", "Cablu 3×1,5 mm²", "circuitul de iluminat"));
    out.push({ group: "instalatii", nameRo: "Tub de protecție pentru cablul de alimentare", spec: "pentru exterior; cu bandă avertizoare dacă e îngropat", unit: "m", quantity: q.feederM, dopStandard: "EN 61386 (declarație UE)" });
    out.push(fromPrice("instalatii", "elec-rcd-breaker", 1, "— (Directiva joasă tensiune, declarație UE)", "Întrerupător automat cu protecție diferențială (RCBO)", "C16 A / 30 mA, tip A, în tabloul locuinței"));
    out.push(fromPrice("instalatii", "elec-consumer-unit", 1, "EN 61439-3 (declarație UE)", "Tablou electric anexă TE-A", "4–6 module, cu bară PE"));
    out.push({ group: "instalatii", nameRo: "Aparataj TE-A: separator 2P 25 A, MCB C10 A, MCB C16 A", spec: "montaj pe șină DIN", unit: "set", quantity: 1, dopStandard: "EN 60898-1 / EN 60947-3 (declarație UE)" });
    out.push(fromPrice("instalatii", "elec-socket", q.sockets, "— (declarație UE de conformitate)", "Priză cu împământare", "16 A, la 30 cm de pardoseală"));
    out.push(fromPrice("instalatii", "elec-switch", q.switches, "— (declarație UE de conformitate)", "Întrerupător", "dublu la ușa de intrare (interior + exterior), la 1,10 m"));
    out.push(fromPrice("instalatii", "elec-led-panel", q.interiorLights, "— (declarație UE de conformitate)", "Corp de iluminat LED interior", "aplică de tavan"));
    if (q.exteriorLights) out.push({ group: "instalatii", nameRo: "Corp de iluminat LED exterior", spec: "IP44, deasupra ușii", unit: "buc", quantity: q.exteriorLights, dopStandard: "— (declarație UE de conformitate)" });
  }

  // ── Prinderi ──
  out.push(fromPrice("prinderi", "fast-brackets-set", 2 * n, "EN 14545", "Colțari și plăci metalice zincate", "prindere modul–reazem și modul–modul"));
  out.push(fromPrice("prinderi", "fast-screws-box", 4 * n, "EN 14592", "Șuruburi pentru lemn, zincate", "4,5×60 mm, cutie 200 buc"));
  out.push({ group: "prinderi", nameRo: "Ancoră de pământ înșurubată (la nevoie)", spec: "ancorare la vânt, după calcul", unit: "buc", quantity: 4 * n, dopStandard: "ETA (de confirmat de inginer)" });

  return out;
}

/** Quantity in Romanian format: integers plain, else one decimal with a comma. */
export const roQty = (q: number) => (Number.isInteger(q) ? String(q) : q.toFixed(1).replace(".", ","));
