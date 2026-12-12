/**
 * 8.05: where each room goes, for every automatic proposal (wizard, Express).
 * Pure and deterministic.
 * ─────────────────────────────────────────────────────────────────────────
 * Costin's first real Express run (11 Dec 2026) gave a U of single rooms with
 * the terrace between kitchen and bathroom. This replaces the fixed
 * line / L / T / U strips with a small search:
 *
 *   1. Footprints: every compact block for the closed modules, a rectangle or a
 *      rectangle with one corner cut out (simple L). Row 0 is north.
 *   2. Rooms: start from a few fixed orders and swap pairs while the plan gets
 *      better. "Better" = the list in principles.ts, nothing is decided here.
 *   3. Terrace: last, outside the block, with the same list.
 *   4. The best plans get their real walls (`computeHouseWalls`: shared walls,
 *      A2 interior doors); the first one with no door problem wins.
 */
import { builtAreaM2 } from "@/features/design/sharedWalls";
import { computeHouseWalls, OFFSET, SIDES, cellKey, type HouseCell } from "@/features/design/houseWalls";
import { doorFindings, planView } from "./planChecks";
import { PLACEMENT_PRINCIPLES, placementScore, type PlanView } from "./principles";

interface Pos { row: number; col: number }
export type HouseShape = "line" | "compact" | "L-shape";
export interface HousePlan { cells: HouseCell[]; shape: HouseShape }
export interface RoomCounts {
  living: number; kitchen: number; hallway: number; bedrooms: number;
  bathrooms: number; office: number; storage: number; terrace: number;
}

/** Rooms in the order they are listed (and labelled): day, circulation, night, utility, terrace. */
export function roomList(r: RoomCounts): string[] {
  const of = (type: string, n: number) => Array.from({ length: n }, () => type);
  return [
    ...of("living", r.living), ...of("kitchen", r.kitchen), ...of("hallway", r.hallway),
    ...of("bedroom", r.bedrooms), ...of("bathroom", r.bathrooms), ...of("office", r.office), ...of("storage", r.storage),
    ...of("terrace", r.terrace),
  ];
}

// ─── 1. Footprints ───────────────────────────────────────────

const MAX_ROWS = 4;
const MAX_COLS = 7;
/** How much more built area than the most compact block is still considered. */
const AREA_SLACK = 1.08;

/** Rectangles and one-notch L shapes of exactly n cells, most compact first. The notch is on the west side (see `mirrored`). */
export function compactFootprints(n: number): { cells: Pos[]; shape: HouseShape }[] {
  const out: { cells: Pos[]; shape: HouseShape; area: number }[] = [];
  const add = (R: number, C: number, skip: (r: number, c: number) => boolean, shape: HouseShape) => {
    const cells: Pos[] = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (!skip(r, c)) cells.push({ row: r, col: c });
    out.push({ cells, shape, area: builtAreaM2(cells) + Math.abs(C - R) * 0.01 });
  };
  for (let R = 1; R <= MAX_ROWS; R++) for (let C = R === 1 ? 1 : 2; C <= MAX_COLS; C++) {
    const cut = R * C - n;
    if (cut === 0) add(R, C, () => false, R === 1 ? "line" : "compact");
    for (let h = 1; cut > 0 && h < R; h++) {
      const w = cut / h;
      if (!Number.isInteger(w) || w >= C) continue;
      for (const top of [true, false]) add(R, C, (r, c) => (top ? r < h : r >= R - h) && c < w, "L-shape");
    }
  }
  out.sort((a, b) => a.area - b.area);
  const limit = out[0].area * AREA_SLACK;
  return out.filter((f) => f.area <= limit).map(({ cells, shape }) => ({ cells, shape }));
}

// ─── 2. Rooms on a footprint ─────────────────────────────────

const typed = (cells: Pos[], types: string[]): HouseCell[] => cells.map((c, i) => ({ ...c, moduleType: types[i] }));

/** Swap pairs of rooms while the plan improves. */
function improve(v: PlanView): number {
  const swap = (i: number, j: number) => {
    const a = v.types[i], b = v.types[j], flip = (1 << i) | (1 << j);
    v.types[i] = b; v.types[j] = a;
    v.at[a] ^= flip; v.at[b] ^= flip;
  };
  let score = placementScore(v);
  for (let pass = 0; pass < 30; pass++) {
    let best: [number, number] | null = null;
    for (let i = 0; i < v.types.length; i++) for (let j = i + 1; j < v.types.length; j++) {
      if (v.types[i] === v.types[j]) continue;
      swap(i, j);
      const s = placementScore(v, PLACEMENT_PRINCIPLES, score);
      swap(i, j);
      if (s < score - 1e-9) { score = s; best = [i, j]; }
    }
    if (!best) break;
    swap(...best);
  }
  return score;
}

/** Fixed shuffles (no Math.random: the same brief always gives the same house). */
function shuffled(list: string[], seed: number): string[] {
  const a = [...list];
  let x = seed * 2654435761 >>> 0;
  for (let i = a.length - 1; i > 0; i--) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    const j = x % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const STARTS = 12;

const mirrored = (cells: Pos[]): Pos[] => {
  const last = Math.max(...cells.map((c) => c.col));
  return cells.map((c) => ({ row: c.row, col: last - c.col }));
};

// ─── 3. Terrace ──────────────────────────────────────────────

/** The house with n terrace modules side by side around the block, where the principles like them best. */
function withTerrace(house: HouseCell[], n: number): { cells: HouseCell[]; score: number } | null {
  const closed = new Set(house.map((c) => cellKey(c.row, c.col)));
  const free = new Map<string, Pos>();
  for (const c of house) for (const s of SIDES) {
    const p = { row: c.row + OFFSET[s][0], col: c.col + OFFSET[s][1] };
    if (!closed.has(cellKey(p.row, p.col))) free.set(cellKey(p.row, p.col), p);
  }
  let best: { cells: HouseCell[]; score: number } | null = null;
  for (const p of free.values()) for (const [dr, dc] of n > 1 ? [[0, 1], [1, 0]] : [[0, 1]]) {
    const terrace = Array.from({ length: n }, (_, i) => ({ row: p.row + dr * i, col: p.col + dc * i, moduleType: "terrace" }));
    if (terrace.some((c) => !free.has(cellKey(c.row, c.col)))) continue;
    const cells = [...house, ...terrace];
    const score = placementScore(planView(cells));
    if (!best || score < best.score - 1e-9) best = { cells, score };
  }
  return best;
}

// ─── 4. The plan ─────────────────────────────────────────────

/** How many of the best plans get their real walls computed. */
const CHECKED_PLANS = 10;

/** The house plan for these rooms. `shape` limits the search to one kind of footprint. */
export function planHouse(rooms: RoomCounts, shape?: HouseShape): HousePlan {
  const all = roomList(rooms);
  const closed = all.filter((t) => t !== "terrace");
  const plans = new Map<string, HousePlan & { score: number; id: string }>();
  const footprints = compactFootprints(closed.length);
  for (const f of footprints.some((x) => x.shape === shape) ? footprints.filter((x) => x.shape === shape) : footprints) {
    // both mirrors: sun and street tell east from west
    const places = f.shape === "L-shape" ? [f.cells, mirrored(f.cells)] : [f.cells];
    for (const place of places) for (let k = 0; k < STARTS; k++) {
      const v = planView(typed(place, k === 0 ? closed : shuffled(closed, k)));
      let score = improve(v);
      let cells = typed(place, v.types);
      const id = cells.map((c) => `${c.row},${c.col}:${c.moduleType}`).sort().join("|");
      if (plans.has(id)) continue;
      if (rooms.terrace > 0) {
        const open = withTerrace(cells, rooms.terrace);
        if (!open) continue;
        ({ cells, score } = open);
      }
      plans.set(id, { cells, shape: f.shape, score, id });
    }
  }
  const list = [...plans.values()].sort((a, b) => a.score - b.score || a.id.localeCompare(b.id));
  let best = list[0];
  let fewest = Infinity;
  for (const p of list.slice(0, CHECKED_PLANS)) {
    const wrong = doorFindings(p.cells, computeHouseWalls(p.cells)).length;
    if (wrong < fewest) { best = p; fewest = wrong; }
    if (wrong === 0) break;
  }
  return { cells: ordered(best.cells, all), shape: best.shape };
}

/** Shift the plan to row / col ≥ 0 and list the modules in the room order (day zone first). */
function ordered(cells: HouseCell[], rooms: string[]): HouseCell[] {
  const r0 = Math.min(...cells.map((c) => c.row)), c0 = Math.min(...cells.map((c) => c.col));
  const rank = [...new Set(rooms)];
  return cells
    .map((c) => ({ ...c, row: c.row - r0, col: c.col - c0 }))
    .sort((a, b) => rank.indexOf(a.moduleType) - rank.indexOf(b.moduleType) || a.row - b.row || a.col - b.col);
}
