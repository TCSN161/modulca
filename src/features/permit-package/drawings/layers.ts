/**
 * 5.27 (architect feedback A1–A4): ONE source for the layers the P2 package
 * draws and writes — the MVP build-up T3 in design/specs/tierBuildUps.ts
 * (R10). Walls, floor and roof are drawn layer by layer at 1:25 and every
 * text (memoriu, roof plan, notes) uses the wording below, so the package
 * never says "PIR" in one place and "mineral wool" in another without
 * naming the element.
 *
 * Wall = "sandwich" (docs/MCA-DOC-SISTEM-MODUL-DECIZII-2026-12-09.md §4):
 * cladding + exterior face panel (battens + wood-fibre) | timber frame 10 cm
 * with insulation | thin interior face panel (battens) + finish → 25 cm.
 * Orientative (R10 §10), not checked by an engineer.
 */
import { tierBuildUp, type Layer, type LayerKind } from "@/features/design/specs/tierBuildUps";
import { FLAT_ROOF_M, FLOOR_CASSETTE_M, MODULE_WALL_M } from "@/features/design/specs/moduleSpec";

/** The MVP build-up drawn in the package (T3, 25 cm all-year wall). */
export const PACKAGE_TIER = tierBuildUp("T3");

/** One band of a drawn element: thickness in metres, what it is, short Romanian label. */
export interface Band {
  m: number;
  kind: LayerKind | "finish";
  ro: string;
  /** Sandwich zone of a wall band (wall only). */
  zone?: "exterior" | "cadru" | "interior";
}

/** "OSB/3 22 mm nut-feder, bandat" → "OSB/3 22 mm nut-feder" (first clause, short for drawings). */
const short = (l: Layer) => l.name.ro.replace(/\s*\(EN [^)]+\)/, "");

/** Membranes (0 mm) attached to the next band's label, so nothing is dropped. */
function bands(layers: Layer[], zoneOf?: (l: Layer, i: number) => Band["zone"]): Band[] {
  const out: Band[] = [];
  let pending: string[] = [];
  layers.forEach((l, i) => {
    if (!l.mm) { pending.push(short(l).toLowerCase()); return; }
    const ro = pending.length ? `${short(l)} + ${pending.join(" + ")}` : short(l);
    pending = [];
    out.push({ m: l.mm / 1000, kind: l.kind, ro, zone: zoneOf?.(l, i) });
  });
  if (pending.length && out.length) out[out.length - 1].ro += ` + ${pending.join(" + ")}`;
  return out;
}

/** Index of the timber frame in the T3 wall (inside → outside). */
const FRAME_AT = PACKAGE_TIER.wall.findIndex((l) => l.kind === "frame");

/** Wall bands OUTSIDE → INSIDE (as read on a plan or section from the façade in). */
export const WALL_BANDS: Band[] = bands(
  [...PACKAGE_TIER.wall].reverse(),
  (_l, i) => {
    const insideIdx = PACKAGE_TIER.wall.length - 1 - i;
    return insideIdx > FRAME_AT ? "exterior" : insideIdx === FRAME_AT ? "cadru" : "interior";
  },
);

/** Floor bands TOP → BOTTOM; the gap to the 25 cm cassette is the floor finish (±0,00 on top). */
export const FLOOR_BANDS: Band[] = (() => {
  const b = bands(PACKAGE_TIER.floor);
  const rest = Math.round((FLOOR_CASSETTE_M - b.reduce((s, x) => s + x.m, 0)) * 1000) / 1000;
  return rest > 0 ? [{ m: rest, kind: "finish" as const, ro: "Pardoseală finită (LVT / parchet)" }, ...b] : b;
})();

/** Roof bands BOTTOM → TOP (inside → outside); total ≈ FLAT_ROOF_M. */
export const ROOF_BANDS: Band[] = bands(PACKAGE_TIER.roof);

/** Sum of the drawn wall bands, m (≈ MODULE_WALL_M). */
export const WALL_BANDS_M = Math.round(WALL_BANDS.reduce((s, b) => s + b.m, 0) * 1000) / 1000;

/** Bands of a wall rescaled to exactly MODULE_WALL_M (the app geometry), so plans close at 3,00 m. */
export function wallBandsFit(total = MODULE_WALL_M): Band[] {
  const k = total / WALL_BANDS.reduce((s, b) => s + b.m, 0);
  return WALL_BANDS.map((b) => ({ ...b, m: b.m * k }));
}

/**
 * 5.33e (Costin, 11 Dec, decision doc §1a): the wall BETWEEN two modules is
 * one wall, symmetric about the grid axis: panel + finish 7.5 cm | frame
 * 10 cm on the axis | panel + finish 7.5 cm = 25 cm, no cladding. Each face
 * = the T3 interior face (board + service battens + OSB, no vapour membrane
 * between two warm rooms) stretched to 7.5 cm. Orientative, for the engineer.
 */
export const SHARED_FACE_M = 0.075;
export const SHARED_WALL_BANDS: Band[] = (() => {
  // Room face → frame: board, service battens, OSB (T3 inside layers, membranes dropped).
  const inner = bands(PACKAGE_TIER.wall.slice(0, FRAME_AT).filter((l) => l.kind !== "membrane"));
  const k = SHARED_FACE_M / inner.reduce((s, b) => s + b.m, 0);
  const face: Band[] = inner.map((b) => ({ ...b, m: b.m * k, zone: "interior" }));
  const frame = bands([PACKAGE_TIER.wall[FRAME_AT]])[0];
  return [...face, { ...frame, m: MODULE_WALL_M - 2 * SHARED_FACE_M, zone: "cadru" }, ...[...face].reverse()];
})();

/** Roof bands scaled to the 0,20 m roof of the height stack (moduleHeight.ts). */
export function roofBandsFit(total = FLAT_ROOF_M): Band[] {
  const sum = ROOF_BANDS.reduce((s, b) => s + b.m, 0);
  return ROOF_BANDS.map((b) => ({ ...b, m: (b.m * total) / sum }));
}

const cm = (m: number) => {
  const v = Math.round(m * 1000) / 10;
  return Number.isInteger(v) ? String(v) : v.toFixed(1).replace(".", ",");
};

/** Romanian lines for a layer legend: "2,0 cm — Lambriu exterior din lemn". */
export const bandLinesRo = (b: Band[]) => b.map((x) => `${cm(x.m)} cm — ${x.ro}`);

// ── A1: thermal insulation per element, from the same layers ──
const insulation = (layers: Layer[]) =>
  layers.filter((l) => l.kind === "pir" || l.kind === "wool" || (l.kind === "fibre" && (l.mm ?? 0) >= 40) || /vată|wool/i.test(l.name.en + l.name.ro));

function insulationRo(layers: Layer[]): string {
  return insulation(layers).map((l) => {
    if (l.kind === "pir") return `PIR ${l.mm} mm`;
    if (l.kind === "fibre") return `fibră de lemn ${l.mm} mm`;
    const mm = /(\d+)/.exec(l.name.ro.replace(/C24/, ""))?.[1] ?? String(l.mm);
    return `vată minerală ${mm} mm`;
  }).join(" + ");
}

/**
 * "Termoizolație: pereți — vată minerală 100 mm + fibră de lemn 55 mm;
 * pardoseală — vată minerală 200 mm; acoperiș — PIR 60 mm" (A1: one wording).
 */
export const INSULATION_RO = {
  wall: insulationRo(PACKAGE_TIER.wall),
  floor: insulationRo(PACKAGE_TIER.floor),
  roof: insulationRo(PACKAGE_TIER.roof),
};
export const INSULATION_LINE_RO =
  `Termoizolație (pe element): pereți — ${INSULATION_RO.wall}; pardoseală — ${INSULATION_RO.floor}; acoperiș — ${INSULATION_RO.roof}`;

/** A2: the one roof wording of the package (memoriu, plans, elevations). */
export const ROOF_FALL_PCT = 2;
export const ROOF_FORM_RO = "acoperiș plat (terasă necirculabilă), cu pantă de 1,5–2 % spre jgheab";

/**
 * TODO(B2/B3, Costin + engineer): roof insulation (PIR 60 → 100 / wool 150–200)
 * and metal sheet vs EPDM are pending decisions; when tierBuildUps.ts T3 changes,
 * every drawing and text here follows automatically. Do not hard-code them here.
 */
export const PENDING_ROOF_DECISION = "B2/B3";
