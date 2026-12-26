/**
 * Placement checks on a whole plan (8.05): any list of modules → PlanView, and
 * the door principles (R14 PLC-02, PLC-06, PLC-07), which need the real walls.
 */
import { isOutdoor, neighbourKey, cellKey, OPPOSITE, SIDES, type HouseCell } from "../houseWalls";
import type { WallConfigs } from "../store";
import { hasOwnHall } from "../halfBathLayouts";
import { placementFindings, type PlanView } from "./principles";

/** The plan as the principles see it. Closed modules first, terraces apart. */
export function planView(cells: HouseCell[]): PlanView {
  const closed = cells.filter((c) => !isOutdoor(c.moduleType));
  const index = new Map(closed.map((c, i) => [cellKey(c.row, c.col), i]));
  const all = new Set(cells.map((c) => cellKey(c.row, c.col)));
  const v: PlanView = { types: closed.map((c) => c.moduleType), nb: [], ext: [], at: {}, terraces: [] };
  closed.forEach((c, i) => {
    if (hasOwnHall(c)) v.ownHall = (v.ownHall ?? 0) | (1 << i);
    v.at[c.moduleType] = (v.at[c.moduleType] ?? 0) | (1 << i);
    const near = SIDES.map((s) => index.get(neighbourKey(c.row, c.col, s)));
    v.nb.push(near.reduce<number>((m, j) => (j === undefined ? m : m | (1 << j)), 0));
    v.ext.push(SIDES.filter((_, k) => near[k] === undefined));
  });
  for (const t of cells) if (isOutdoor(t.moduleType)) v.terraces.push({
    touches: SIDES.flatMap((s) => {
      const i = index.get(neighbourKey(t.row, t.col, s));
      return i === undefined ? [] : [{ i, side: OPPOSITE[s] }];
    }),
    free: SIDES.filter((s) => !all.has(neighbourKey(t.row, t.col, s))).length,
  });
  return v;
}

/** Rooms you may walk through. */
const CIRCULATION = ["hallway", "living", "kitchen"];

/**
 * PLC-02: rooms that cannot be reached from the front door without going
 * outside or through a bedroom, bathroom, office or storage ("row,col" keys).
 * A bathroom of its own behind a bedroom is fine.
 */
export function unreachableRooms(cells: HouseCell[], walls: Map<string, WallConfigs>): string[] {
  const typeOf = new Map(cells.map((c) => [cellKey(c.row, c.col), c.moduleType]));
  const closed = cells.filter((c) => !isOutdoor(c.moduleType));
  const key = (c: HouseCell) => cellKey(c.row, c.col);
  const hasFrontDoor = (c: HouseCell) => SIDES.some((s) => {
    const t = typeOf.get(neighbourKey(c.row, c.col, s));
    return walls.get(key(c))![s] === "door" && (!t || isOutdoor(t));
  });
  const rank = (t: string) => CIRCULATION.indexOf(t);
  const entrance = closed.some((c) => rank(c.moduleType) >= 0)
    ? closed.filter((c) => rank(c.moduleType) >= 0) : closed; // a pod has no day zone
  const start = entrance.filter(hasFrontDoor)
    .sort((a, b) => rank(a.moduleType) - rank(b.moduleType))[0];
  if (!start) return closed.map(key);
  const seen = new Set([key(start)]);
  const stack = [key(start)];
  while (stack.length) {
    const k = stack.pop()!;
    const from = typeOf.get(k)!;
    const [row, col] = k.split(",").map(Number);
    for (const s of SIDES) {
      const nk = neighbourKey(row, col, s);
      const t = typeOf.get(nk);
      if (!t || isOutdoor(t) || seen.has(nk)) continue;
      if (!["door", "shared", "none"].includes(walls.get(k)![s])) continue;
      if (rank(from) < 0 && !(from === "bedroom" && t === "bathroom")) continue;
      seen.add(nk);
      stack.push(nk);
    }
  }
  return closed.map(key).filter((k) => !seen.has(k));
}

/** The door principles that a plan breaks with these walls. */
export function doorFindings(cells: HouseCell[], walls: Map<string, WallConfigs>): string[] {
  const out = unreachableRooms(cells, walls).map((k) => `PLC-02 ${k}`);
  const typeOf = new Map(cells.map((c) => [cellKey(c.row, c.col), c.moduleType]));
  const baths = cells.filter((c) => c.moduleType === "bathroom");
  const opensTo = (c: HouseCell) => SIDES.flatMap((s) =>
    (walls.get(cellKey(c.row, c.col))![s] === "door" ? [typeOf.get(neighbourKey(c.row, c.col, s)) ?? "outside"] : []));
  if (baths.length && cells.filter((c) => c.moduleType === "bedroom").length > 1
    && !baths.some((b) => opensTo(b).some((t) => t === "hallway" || t === "living" || (t === "kitchen" && hasOwnHall(b))))) out.push("PLC-06");
  for (const b of baths) if (!hasOwnHall(b) && opensTo(b).includes("kitchen")) out.push(`PLC-07 ${cellKey(b.row, b.col)}`);
  return out;
}

/** Every hard principle the plan breaks, doors included (empty = a correct house). */
export function brokenPrinciples(cells: HouseCell[], walls: Map<string, WallConfigs>): string[] {
  return [...placementFindings(planView(cells)).filter((f) => f.kind === "hard").map((f) => f.id), ...doorFindings(cells, walls)];
}
