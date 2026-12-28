import { describe, expect, it } from "vitest";
import type { ModuleConfig } from "../store";
import { WALL_MATERIALS } from "../layouts";
import { materialList } from "@/features/permit-package/materials";
import { buildProjectData } from "@/features/permit-package/projectData";
import { SAMPLE_MODULES } from "@/features/permit-package/sample";
import { isTimberLined, TIMBER_LINING_ID, wallLayers } from "./lining";
import { totalMm } from "./tierBuildUps";

const two = (a: string, b: string): ModuleConfig[] => [
  { ...SAMPLE_MODULES[0], wallColor: a },
  { ...SAMPLE_MODULES[0], col: SAMPLE_MODULES[0].col + 1, wallColor: b },
];
const finishes = (m: ModuleConfig[]) => {
  const p = buildProjectData(m, { projectNo: "T", projectTitle: "T", date: "2026-12-26" });
  const l = materialList(m, p);
  const sum = (re: RegExp) => l.filter((x) => re.test(x.nameRo)).reduce((s, x) => s + x.quantity, 0);
  return { p, timber: sum(/Lambriu interior/), gypsum: sum(/gips-fibră/) };
};

describe("timber panelling inside", () => {
  it("is one of the wall finishes; an open terrace has no wall to line", () => {
    expect(WALL_MATERIALS.some((w) => w.id === TIMBER_LINING_ID)).toBe(true);
    expect(isTimberLined({ wallColor: TIMBER_LINING_ID, moduleType: "terrace" })).toBe(false);
  });
  it.each(["T2", "T3", "T4"] as const)("%s keeps its thickness and every layer behind the board", (tier) => {
    const a = wallLayers(tier), b = wallLayers(tier, true);
    expect(totalMm(b)).toBe(totalMm(a));
    expect(b[0].name.ro).toContain("Lambriu interior");
    expect(b.slice(-(a.length - 1))).toEqual(a.slice(1));
  });
  it("the summer wall has no board to replace", () => expect(wallLayers("T1", true)).toEqual(wallLayers("T1")));
  it("materials: the timber replaces board on the walls, never on the ceiling, and the total stays", () => {
    const none = finishes(two("sage", "sage")), one = finishes(two(TIMBER_LINING_ID, "sage")), all = finishes(two(TIMBER_LINING_ID, TIMBER_LINING_ID));
    expect(none.timber).toBe(0);
    expect(none.p.timberLinedRo).toBeUndefined();
    expect(one.timber).toBeGreaterThan(0);
    expect(all.timber).toBeCloseTo(2 * one.timber, 0);
    expect(all.gypsum).toBeCloseTo(all.p.usableAreaM2, 0);
    for (const x of [one, all]) expect(x.timber + x.gypsum).toBeCloseTo(none.gypsum, 1);
  });
});
