import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { BUILDING_PRESETS } from "@/shared/types";

it("every ready-made building has its picture from above", () => {
  expect(BUILDING_PRESETS.map((p) => p.id).filter((id) => !existsSync(join(process.cwd(), "public/images/plans", `${id}.webp`)))).toEqual([]);
});
