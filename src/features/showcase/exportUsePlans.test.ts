/**
 * The plan picture of every /uses page. Normal run: every use has its picture.
 * With USEPLAN_OUT=<abs dir> it writes each use as JSON for scripts/blender/plan_topview.py, from the
 * same furniture and the same front as the concept picture (uses.ts). After a change there:
 *   USEPLAN_OUT=<dir> npx vitest run src/features/showcase/exportUsePlans.test.ts
 *   MARGIN=1.1 PX=1000 ASPECT=1.3333 blender -b --factory-startup --python scripts/blender/plan_topview.py -- <dir>/<slug>.json <dir>/<slug>.png
 *   then 800 × 600 webp in public/images/plans/uses/<slug>.webp
 */
import { existsSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cellsWithLayout } from "@/features/guest-project/startUse";
import { buildModules } from "@/features/design/landSync";
import { withHouseDoors } from "@/features/design/houseDoors";
import { cellKey } from "@/features/design/houseWalls";
import { modelFrame } from "@/features/design/layouts";
import { moduleOrigin } from "@/features/design/sharedWalls";
import { realGlbPath } from "@/features/design/components/shared/realModels";
import { openJoints, planOpening } from "@/features/design/components/technical/drawings/TimberPlan";
import { planSides } from "@/features/permit-package/drawings/sharedPlan";
import { USE_CASES, moduleItems, planImagePath, type ShowModule, type UseCase } from "./uses";

/** The entry side of the concept picture; the configurator starts with one door there. */
const FRONT = {
  glass: { type: "glass", opening: { kind: "glass", a: 0.3, w: 2.4 } },
  doors: { type: "doors", opening: { kind: "doors", a: 0.6, w: 1.8 } },
  solid: { type: "solid", opening: null },
} as const;

/** A bathroom with a closed front is entered from the room west of it. */
const bathDoor = (room: string) => ({ kind: "door", a: room === "bedroom" ? 1.3 : 1.85, w: 0.8, hingeAtStart: false, inward: false });

function planOf(use: UseCase) {
  const modules = withHouseDoors(buildModules(cellsWithLayout(use), { floor: "oak", wall: "alabaster" }));
  const built = modules.map(openJoints), sides = planSides(built);
  const at = (row: number, col: number): ShowModule | undefined => use.modules[modules.findIndex((m) => m.row === row && m.col === col)];
  return modules.map((m, i) => {
    const show = use.modules[i], ps = sides.get(cellKey(m.row, m.col))!, o = moduleOrigin(m.row, m.col);
    const inFront = at(m.row + 1, m.col);
    const walls: object[] = [...ps.ext, ...ps.shared]
      .filter((side) => side !== "south" || !!inFront)
      .map((side) => ({ side, interior: ps.shared.includes(side), type: ps.walls[side].type, opening: side === "east" && at(m.row, m.col + 1)?.front === "solid" ? bathDoor(m.moduleType) : planOpening(built[i], side, ps) }));
    if (!inFront && show.front !== "open") walls.push({ side: "south", interior: false, ...FRONT[show.front] });
    return {
      type: m.moduleType, x: o.x, z: o.z, parts: null, walls,
      items: moduleItems(show).filter((f) => !f.outside).map((f) => {
        const frame = modelFrame(f);
        return { id: f.id, label: f.label, x: f.x, z: f.z, w: f.width, d: f.depth, h: f.height, color: f.color, facing: f.facing ?? "south", ...frame, glb: f.glb ?? realGlbPath(f.label, frame.modelW, frame.modelD) };
      }),
    };
  });
}

describe("plan pictures of the uses", () => {
  const out = process.env.USEPLAN_OUT;
  it.each(USE_CASES.map((u) => u.slug))("%s", (slug) => {
    const use = USE_CASES.find((u) => u.slug === slug)!;
    if (out) writeFileSync(`${out}/${slug}.json`, JSON.stringify(planOf(use), null, 1));
    else expect(existsSync(`public${planImagePath(slug)}`)).toBe(true);
  });
});
