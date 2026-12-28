/**
 * Placement principles: where rooms belong in a house. Data + scoring (8.05).
 * ───────────────────────────────────────────────────────────────────────────
 * Source: docs/research/2026-12-12-R14-principii-amplasare-camere.md (ids
 * PLC-xx, sources and reasons there). Every automatic proposal (wizard,
 * Express) is searched with this list and the house templates are tested
 * against it. To change how houses are laid out: add a line or a new weight
 * here; the search (planHouse.ts) does not need to know.
 *
 * - "hard": the plan is wrong. Cost = number of violations, weight 100.
 * - "soft": chooses between correct plans. Cost × weight = penalty points.
 *
 * Row 0 is north. Doors (PLC-02, 06, 07) need the real walls: see doorFindings
 * in planChecks.ts. The room program (PLC-09, PLC-12) is in wizard/generator.ts.
 */
import type { WallSide } from "../store";

/** A plan as the principles see it. Masks: bit i = closed module i. */
export interface PlanView {
  types: string[];
  /** Neighbouring closed modules of module i. */
  nb: number[];
  /** Sides of module i without a closed module (a terrace counts as open). */
  ext: WallSide[][];
  /** Closed modules per room type. */
  at: Record<string, number>;
  /** Bathrooms with their own small hall (halfBathLayouts.ts). */
  ownHall?: number;
  /** Terrace modules: the closed modules they touch (side seen from the closed module) and their free sides. */
  terraces: { touches: { i: number; side: WallSide }[]; free: number }[];
}

export interface PlacementPrinciple {
  id: string;
  kind: "hard" | "soft";
  weight: number;
  /** What it asks for (developer text, not shown in the app). */
  text: string;
  /** 0 or more, 0 = fine. */
  cost: (v: PlanView) => number;
}

// ─── Helpers on masks ────────────────────────────────────────

export const bits = (m: number) => { let n = 0; for (; m; m &= m - 1) n++; return n; };
const of = (v: PlanView, type: string) => v.at[type] ?? 0;
const day = (v: PlanView) => of(v, "living") | of(v, "kitchen");
const near = (v: PlanView, i: number, mask: number) => (v.nb[i] & mask) !== 0;
/** The kitchen, for a bathroom whose own hall keeps the two apart. */
const hallDoor = (v: PlanView, i: number) => ((v.ownHall ?? 0) & (1 << i) ? of(v, "kitchen") : 0);

/** Sum over the modules in a mask. */
function sum(mask: number, f: (i: number) => number): number {
  let total = 0;
  for (; mask; mask &= mask - 1) total += f(31 - Math.clz32(mask & -mask));
  return total;
}
const count = (mask: number, f: (i: number) => boolean) => sum(mask, (i) => (f(i) ? 1 : 0));

/** Separate groups of touching modules in a mask. */
export function groupCount(nb: number[], mask: number): number {
  let groups = 0;
  for (let left = mask; left; groups++) {
    let group = left & -left;
    for (let grown = group; grown;) {
      const i = 31 - Math.clz32(grown);
      grown &= ~(1 << i);
      const fresh = nb[i] & left & ~group;
      group |= fresh;
      grown |= fresh;
    }
    left &= ~group;
  }
  return groups;
}
const extraGroups = (v: PlanView, mask: number) => Math.max(0, groupCount(v.nb, mask) - 1);

/** Cheapest free side of the modules in a mask; `none` when they have no free side. */
function bestSide(v: PlanView, mask: number, cost: Record<WallSide, number>, none: number): number {
  let best = Infinity;
  sum(mask, (i) => { for (const s of v.ext[i]) best = Math.min(best, cost[s]); return 0; });
  return best === Infinity ? none : best;
}

/** Outside sides compared with the fewest possible for this many modules (1 = as compact as it gets). */
export function envelopeRatio(v: PlanView): number {
  const sides = v.ext.reduce((n, e) => n + e.length, 0);
  return sides / (2 * Math.ceil(2 * Math.sqrt(v.types.length)));
}

// ─── The list ────────────────────────────────────────────────

const HARD = 100;

/** Re-weighted copies can be passed to the search; this is the default list. */
export const PLACEMENT_PRINCIPLES: PlacementPrinciple[] = [
  // Hard
  { id: "PLC-01", kind: "hard", weight: HARD, text: "the closed house is one piece without counting the terrace",
    cost: (v) => extraGroups(v, (1 << v.types.length) - 1) },
  { id: "PLC-03", kind: "hard", weight: HARD, text: "the kitchen is next to the living room",
    cost: (v) => (of(v, "living") ? count(of(v, "kitchen"), (i) => !near(v, i, day(v))) : 0) },
  { id: "PLC-04", kind: "hard", weight: HARD, text: "living room and kitchen are one space, the living modules side by side",
    cost: (v) => extraGroups(v, day(v)) + 0.4 * extraGroups(v, of(v, "living")) },
  { id: "PLC-05", kind: "hard", weight: HARD, text: "every room people stay in has an outside wall",
    cost: (v) => count(of(v, "bedroom") | of(v, "office"), (i) => v.ext[i].length === 0)
      + (day(v) && !count(day(v), (i) => v.ext[i].length > 0) ? 1 : 0) },
  { id: "PLC-06", kind: "hard", weight: HARD, text: "one bathroom for everybody: off the hallway or the living room, or off the kitchen through its own small hall (free with one bedroom)",
    cost: (v) => (bits(of(v, "bedroom")) > 1 && of(v, "bathroom")
      && !count(of(v, "bathroom"), (i) => near(v, i, of(v, "hallway") | of(v, "living") | hallDoor(v, i))) ? 1 : 0) },
  { id: "PLC-06b", kind: "hard", weight: HARD, text: "a bathroom can be entered: off the hallway, the living room or a bedroom, never only the kitchen (unless it has its own small hall)",
    cost: (v) => count(of(v, "bathroom"), (i) => !near(v, i, of(v, "hallway") | of(v, "living") | of(v, "bedroom") | hallDoor(v, i))) },
  { id: "PLC-08", kind: "hard", weight: HARD, text: "from 3 bedrooms on, every bedroom is on one hallway; below that (or with no room for a hallway), on the hallway or the day zone",
    cost: (v) => {
      const halls = of(v, "hallway");
      if (!(halls | day(v))) return 0; // a pod: one room
      const entered = bits(of(v, "bedroom")) >= 3 && halls ? halls : halls | day(v);
      return extraGroups(v, halls) + count(of(v, "bedroom"), (i) => !near(v, i, entered));
    } },
  { id: "PLC-10", kind: "hard", weight: HARD, text: "the hallway touches the day zone and has an outside wall for the front door",
    cost: (v) => (!of(v, "hallway") ? 0
      : (day(v) && !count(of(v, "hallway"), (i) => near(v, i, day(v))) ? 1 : 0)
        + (!count(of(v, "hallway"), (i) => v.ext[i].length > 0) ? 1 : 0)) },
  { id: "PLC-11", kind: "hard", weight: HARD, text: "the terrace is outside the house, at the living room or the kitchen, with two free sides",
    cost: (v) => {
      if (!v.terraces.length) return 0;
      const atDay = v.terraces.some((t) => t.touches.some(({ i }) => day(v) & (1 << i)));
      return (atDay || !day(v) ? 0 : 1) + v.terraces.filter((t) => t.free < 2).length;
    } },
  { id: "PLC-13", kind: "hard", weight: HARD, text: "simple outline: at most 1.4 × the fewest outside walls",
    cost: (v) => (envelopeRatio(v) > 1.4 ? 1 : 0) },
  { id: "PLC-14", kind: "hard", weight: HARD, text: "office and storage open off the hallway or the day zone, never only a bedroom or a bathroom",
    cost: (v) => count(of(v, "office") | of(v, "storage"), (i) => !near(v, i, of(v, "hallway") | day(v))) },

  // Soft
  { id: "PLC-20", kind: "soft", weight: 10, text: "compact: few outside walls",
    cost: (v) => (envelopeRatio(v) - 1) / 0.4 },
  { id: "PLC-21", kind: "soft", weight: 8, text: "living room in the sun: south, else east / west",
    cost: (v) => (of(v, "living") ? bestSide(v, of(v, "living"), { south: 0, east: 0.4, west: 0.4, north: 1 }, 1) : 0) },
  { id: "PLC-22", kind: "soft", weight: 6, text: "bedrooms open off the hallway, not the living room (worse: the kitchen)",
    cost: (v) => (of(v, "hallway") ? sum(of(v, "bedroom"), (i) =>
      (near(v, i, of(v, "hallway")) ? 0 : near(v, i, of(v, "living")) ? 1 : 1.35)) : 0) },
  { id: "PLC-23", kind: "soft", weight: 5, text: "one night zone: bedrooms, bathrooms and the hallway together",
    cost: (v) => extraGroups(v, of(v, "bedroom") | of(v, "bathroom") | of(v, "hallway"))
      + 0.5 * extraGroups(v, of(v, "bedroom")) },
  { id: "PLC-24", kind: "soft", weight: 5, text: "terrace on the sunny side of the living room",
    cost: (v) => {
      if (!v.terraces.length) return 0;
      let best = 2; // only at the kitchen
      for (const t of v.terraces) for (const { i, side } of t.touches) if (of(v, "living") & (1 << i)) {
        best = Math.min(best, { south: 0, east: 0.4, west: 0.4, north: 1 }[side]);
      }
      return best;
    } },
  { id: "PLC-25", kind: "soft", weight: 5, text: "hallways at most 20 % of the house, 30 % is a lot",
    cost: (v) => Math.max(0, bits(of(v, "hallway")) / v.types.length - 0.2) * 10 },
  { id: "PLC-26", kind: "soft", weight: 4, text: "front door on the street side; unknown street: north, so the living room keeps the south",
    cost: (v) => bestSide(v, of(v, "hallway"), { north: 0, east: 0.25, west: 0.25, south: 0.75 }, 0) },
  { id: "PLC-27", kind: "soft", weight: 3, text: "morning sun in the bedrooms: east, then south / west",
    cost: (v) => sum(of(v, "bedroom"), (i) => bestSide(v, 1 << i, { east: 0, south: 0.35, west: 0.35, north: 1 }, 1)) },
  { id: "PLC-28", kind: "soft", weight: 3, text: "short pipes: bathrooms against the kitchen or another bathroom",
    cost: (v) => {
      const baths = of(v, "bathroom");
      return baths && count(baths, (i) => near(v, i, baths | of(v, "kitchen"))) === 0 ? 1 : 0;
    } },
  { id: "PLC-29", kind: "soft", weight: 2, text: "bathrooms and storage leave the south side to the rooms",
    cost: (v) => count(of(v, "bathroom") | of(v, "storage"), (i) => v.ext[i].includes("south")) },
  { id: "PLC-30", kind: "soft", weight: 4, text: "the terrace is not in front of a bedroom or bathroom window",
    cost: (v) => v.terraces.reduce((n, t) => n + t.touches.filter(({ i }) =>
      (of(v, "bedroom") | of(v, "bathroom")) & (1 << i)).length, 0) },
  { id: "PLC-31", kind: "soft", weight: 2, text: "quiet: no bedroom wall against the living room or the kitchen",
    cost: (v) => sum(of(v, "bedroom"), (i) => bits(v.nb[i] & day(v))) },
  { id: "PLC-32", kind: "soft", weight: 2, text: "daylight from two sides in the day zone",
    cost: (v) => {
      const sides = new Set<WallSide>();
      sum(day(v), (i) => { for (const s of v.ext[i]) sides.add(s); return 0; });
      return day(v) && sides.size < 2 ? 1 : 0;
    } },
  { id: "PLC-33", kind: "soft", weight: 6, text: "from the hallway straight into the living room, not through the kitchen",
    cost: (v) => (of(v, "hallway") && of(v, "living")
      && !count(of(v, "hallway"), (i) => near(v, i, of(v, "living"))) ? 1 : 0) },
  // 8.05, not in R14
  { id: "PLC-40", kind: "soft", weight: 15, text: "a bathroom opens off the hallway; only a second one belongs to a bedroom",
    cost: (v) => (of(v, "hallway") ? count(of(v, "bathroom"), (i) => !near(v, i, of(v, "hallway"))) : 0) * 0.5 },
  { id: "PLC-41", kind: "soft", weight: 2, text: "the day zone is a block, not a strip",
    cost: (v) => sum(of(v, "living"), (i) => 4 - bits(v.nb[i] & day(v))) },
  { id: "PLC-42", kind: "soft", weight: 10, text: "daylight in every kitchen and living module, not only in the space",
    cost: (v) => sum(day(v), (i) => (v.ext[i].length ? 0 : of(v, "kitchen") & (1 << i) ? 2 : 1)) },
  { id: "PLC-43", kind: "soft", weight: 1, text: "storage, bathrooms and hallways take the blind places, rooms the outside walls",
    cost: (v) => sum(of(v, "storage") | of(v, "hallway"), (i) => v.ext[i].length) },
  { id: "PLC-44", kind: "soft", weight: 5, text: "storage off the hallway or the kitchen, an office off the hallway or the living room",
    cost: (v) => count(of(v, "storage"), (i) => !near(v, i, of(v, "hallway") | of(v, "kitchen")))
      + count(of(v, "office"), (i) => !near(v, i, of(v, "hallway") | of(v, "living"))) },
  { id: "PLC-45", kind: "soft", weight: 2, text: "the terrace does not close the hallway",
    cost: (v) => v.terraces.reduce((n, t) => n + t.touches.filter(({ i }) => of(v, "hallway") & (1 << i)).length, 0) },
];

/**
 * Total penalty of a plan; lower is better, ≥ 100 = a hard principle is broken.
 * Stops counting above `limit` (the search only asks "is it better than ...?").
 */
export function placementScore(v: PlanView, principles = PLACEMENT_PRINCIPLES, limit = Infinity): number {
  let score = 0;
  for (const p of principles) {
    score += p.weight * p.cost(v);
    if (score >= limit) return score;
  }
  return score;
}

/** What costs points in this plan, most expensive first (for tests and tuning). */
export function placementFindings(v: PlanView, principles = PLACEMENT_PRINCIPLES): { id: string; kind: "hard" | "soft"; points: number }[] {
  return principles.map((p) => ({ id: p.id, kind: p.kind, points: p.weight * p.cost(v) }))
    .filter((f) => f.points > 1e-9)
    .sort((a, b) => b.points - a.points);
}
