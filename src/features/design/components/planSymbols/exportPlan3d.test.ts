/**
 * Writes ready-made houses as JSON for scripts/blender/plan_topview.py. Skipped in a normal test run.
 *   PLAN3D_OUT=<abs dir> PLAN3D_IDS=house-family,office-team npx vitest run src/features/design/components/planSymbols/exportPlan3d.test.ts
 */
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { planSides } from "@/features/permit-package/drawings/sharedPlan";
import { BUILDING_PRESETS } from "@/shared/types";
import { withHouseDoors } from "../../houseDoors";
import { roomParts } from "../../halfBathLayouts";
import { cellKey } from "../../houseWalls";
import { presetCells } from "../../projectTemplate";
import { buildModules } from "../../landSync";
import { getModuleLayout } from "../../layoutRotation";
import { modelFrame } from "../../layouts";
import { applyOverride } from "../../rules/adapt";
import { moduleOrigin } from "../../sharedWalls";
import { realGlbPath } from "../shared/realModels";
import { openJoints, planOpening } from "../technical/drawings/TimberPlan";

const OUT = process.env.PLAN3D_OUT;

describe.skipIf(!OUT)("houses for the 3D plan", () => {
  it.each((process.env.PLAN3D_IDS ?? "house-family").split(","))("%s", (id) => {
    const preset = BUILDING_PRESETS.find((b) => b.id === id);
    expect(preset).toBeDefined();
    const cells = presetCells(preset!);
    const modules = withHouseDoors(buildModules(cells, { floor: "oak", wall: "alabaster" }));
    const built = modules.map(openJoints), sides = planSides(built);
    const row0 = Math.min(...modules.map((m) => m.row)), col0 = Math.min(...modules.map((m) => m.col));
    const house = modules.map((m, i) => {
      const o = moduleOrigin(m.row - row0, m.col - col0), ps = sides.get(cellKey(m.row, m.col))!, { furniture, overrides } = getModuleLayout(m);
      return {
        type: m.moduleType, x: o.x, z: o.z,
        // a split module: only its bathroom has tiles
        parts: roomParts(furniture),
        walls: [...ps.ext, ...ps.shared].map((side) => ({ side, interior: ps.shared.includes(side), type: ps.walls[side].type, opening: planOpening(built[i], side, ps) })),
        items: furniture.map((f) => applyOverride(f, overrides[f.id])).map((f) => {
          const frame = modelFrame(f);
          return { id: f.id, label: f.label, x: f.x, z: f.z, w: f.width, d: f.depth, h: f.height, facing: f.facing ?? "south", ...frame, glb: realGlbPath(f.label, frame.modelW, frame.modelD) };
        }),
      };
    });
    writeFileSync(`${OUT}/${id}.json`, JSON.stringify(house, null, 1));
  });
});
