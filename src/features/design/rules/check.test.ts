/**
 * A0 layout rules (5.08): unit cases for the checker + all 24 presets.
 * GEN-01..03 must stay clean (same contract as layouts.overlap.test.ts).
 * Every other violation is recorded in the snapshot — the list Costin decides on.
 * Do not "fix" a snapshot diff by loosening a rule or moving furniture silently.
 */
import { describe, it, expect } from "vitest";
import { ROOM_LAYOUTS } from "../layouts";
import { checkLayout, gradeMin } from "./check";
import { defaultModuleRoom, presetToCheckInput, tagsForLabel } from "./adapt";
import { LAYOUT_RULES } from "./rules";
import type { RoomType, RuleItem } from "./types";

const item = (p: Partial<RuleItem> & Pick<RuleItem, "id">): RuleItem => ({
  label: p.id, tags: [], x0: 0, x1: 50, z0: 0, z1: 50, base: 0, top: 80, front: "south", ...p,
});
const ids = (rule: string, items: RuleItem[], type: RoomType = "bedroom") =>
  checkLayout(defaultModuleRoom(type), items).filter((v) => v.ruleId === rule);

describe("rules data", () => {
  it("every rule is draft, has RO/EN/NL text and a source", () => {
    for (const r of LAYOUT_RULES) {
      expect(r.status).toBe("draft");
      expect(r.text.ro && r.text.en && r.text.nl && r.source).toBeTruthy();
    }
  });
  it("batch order follows the hand-over", () => {
    expect(LAYOUT_RULES.map((r) => r.id)).toEqual([
      "GEN-01", "GEN-02", "GEN-03", "GEN-04", "GEN-05", "BED-02", "BED-05",
      "KIT-01", "BTH-01", "BTH-04", "OFF-02", "GEN-07", "GEN-13",
    ]);
  });
  it("gradeMin", () => {
    expect(gradeMin(60, { pass: 60, block: 55 })).toBeNull();
    expect(gradeMin(57, { pass: 60, block: 55 })).toBe("warn");
    expect(gradeMin(54, { pass: 60, block: 55 })).toBe("block");
  });
  it("tags from labels", () => {
    expect(tagsForLabel("Daybed")).toEqual(["bed"]);
    expect(tagsForLabel("Kitchen Sink")).toEqual(["sink", "worktop", "fixture"]);
    expect(tagsForLabel("Office Chair")).toEqual(["seat"]);
  });
});

describe("checker unit cases (one module, south door 80–170)", () => {
  it("GEN-01: outside the walls and above the ceiling", () => {
    expect(ids("GEN-01", [item({ id: "a", x0: -5, x1: 40 }), item({ id: "b", top: 280 })]).map((v) => v.items[0])).toEqual(["a", "b"]);
  });
  it("GEN-02: overlap beyond 2 cm, flat items exempt", () => {
    const v = ids("GEN-02", [item({ id: "a" }), item({ id: "b", x0: 45, x1: 90 }), item({ id: "rug", top: 2 })]);
    expect(v.map((x) => x.items)).toEqual([["a", "b"]]);
  });
  it("GEN-03: door swing zone", () => {
    expect(ids("GEN-03", [item({ id: "a", x0: 100, x1: 150, z0: 200, z1: 250 })])).toHaveLength(1);
    expect(ids("GEN-03", [item({ id: "high", x0: 100, x1: 150, z0: 240, z1: 250, base: 215, top: 240 })])).toHaveLength(0);
  });
  it("GEN-04: bed in the door corridor (block ≤ 90, warn 90–120)", () => {
    const bed = (z1: number) => item({ id: "bed", tags: ["bed"], x0: 0, x1: 140, z0: z1 - 200, z1 });
    expect(ids("GEN-04", [bed(200)])[0]?.severity).toBe("block");
    expect(ids("GEN-04", [bed(150)])[0]?.severity).toBe("warn");
    expect(ids("GEN-04", [bed(120)])).toHaveLength(0);
  });
  it("GEN-05: a wall of furniture cuts the path to the wardrobe", () => {
    const wardrobe = item({ id: "w", tags: ["wardrobe"], x0: 0, x1: 100, z0: 0, z1: 60, top: 200 });
    const wall = item({ id: "x", x0: 0, x1: 250, z0: 120, z1: 160 });
    expect(ids("GEN-05", [wardrobe])).toHaveLength(0);
    expect(ids("GEN-05", [wardrobe, wall])[0]).toMatchObject({ severity: "block", items: ["w"] });
  });
  it("BED-05: swing wardrobe needs 80, sliding 60", () => {
    const w = (doorType?: "swing" | "sliding") => item({ id: "w", tags: ["wardrobe"], x0: 0, x1: 100, z0: 0, z1: 60, top: 200, doorType });
    const block = item({ id: "b", x0: 0, x1: 100, z0: 130, z1: 180 });
    expect(ids("BED-05", [w(), block])[0]?.severity).toBe("warn");
    expect(ids("BED-05", [w("sliding"), block])).toHaveLength(0);
  });
  it("GEN-07 + GEN-13: tall unit against a window wall", () => {
    const tall = item({ id: "t", x0: 0, x1: 100, z0: 0, z1: 40, top: 200 });
    expect(ids("GEN-07", [tall])[0]?.severity).toBe("block");
    expect(ids("GEN-13", [tall])).toHaveLength(1);
    expect(ids("GEN-13", [tall], "storage")).toHaveLength(0);
  });
});

const cases = ROOM_LAYOUTS.flatMap((r) => r.presets.map((p) => ({ name: `${r.moduleType}/${p.id}`, type: r.moduleType, furniture: p.furniture })));

describe("24 presets against the A0 rules", () => {
  it("has 24 presets", () => expect(cases.length).toBe(24));

  it.each(cases)("$name: GEN-01/02/03 clean", ({ type, furniture }) => {
    const { room, items } = presetToCheckInput(type, furniture);
    expect(checkLayout(room, items).filter((v) => ["GEN-01", "GEN-02", "GEN-03"].includes(v.ruleId))).toEqual([]);
  });

  it("violation list (snapshot = open questions for Costin)", () => {
    const report = Object.fromEntries(cases.map(({ name, type, furniture }) => {
      const { room, items } = presetToCheckInput(type, furniture);
      return [name, checkLayout(room, items).map((v) => `${v.ruleId} ${v.severity} [${v.items.join(",")}] ${v.detail}`)];
    }));
    expect(report).toMatchSnapshot();
  });
});
