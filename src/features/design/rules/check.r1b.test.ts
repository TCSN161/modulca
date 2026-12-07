/**
 * 5.13: unit cases for the R1b §4.2 rules (Neufert 4th ed.), all draft.
 * The preset sweep stays in check.test.ts (snapshot).
 */
import { describe, it, expect } from "vitest";
import { checkLayout } from "./check";
import { defaultModuleRoom, moduleCheckInput, moduleRoom, standaloneWalls, tagsForLabel } from "./adapt";
import { LAYOUT_RULES, R1B_DEFERRED_RULE_IDS } from "./rules";
import type { RoomInput, RoomType, RuleItem } from "./types";

const item = (p: Partial<RuleItem> & Pick<RuleItem, "id">): RuleItem => ({
  label: p.id, tags: [], x0: 0, x1: 50, z0: 0, z1: 50, base: 0, top: 80, front: "south", ...p,
});
const run = (rule: string, room: RoomInput, items: RuleItem[] = []) =>
  checkLayout(room, items, LAYOUT_RULES.filter((r) => r.id === rule));
const mod = (type: RoomType, ceiling = 270) => moduleRoom(type, standaloneWalls(type), ceiling);
const rect = (type: RoomType, w: number, d: number): RoomInput => ({
  type, polygon: [{ x: 0, z: 0 }, { x: w, z: 0 }, { x: w, z: d }, { x: 0, z: d }], openings: [], ceiling: 270, modules: 2,
});

describe("R1b §4.2 rules data", () => {
  const ids = ["SAU-02", "SAU-03", "SAU-05", "SUM-01", "SUM-02", "WSH-01", "OFF-05", "BTH-10", "BTH-11",
    "GAR-01", "GAR-02", "SHP-01", "SHP-02", "SHP-03"];
  it("every new rule is draft and cites its source (Neufert page or MCA)", () => {
    for (const id of ids) {
      const r = LAYOUT_RULES.find((x) => x.id === id);
      expect(r, id).toBeDefined();
      expect(r!.status).toBe("draft");
      expect(r!.source).toMatch(/Neufert 4th p\. \d+|MCA value/);
    }
  });
  it("deferred ids are not coded", () => {
    for (const id of R1B_DEFERRED_RULE_IDS) expect(LAYOUT_RULES.some((r) => r.id === id)).toBe(false);
  });
  it("'Car' gets the car tag", () => {
    expect(tagsForLabel("Car")).toEqual(["car"]);
    expect(tagsForLabel("Cardboard Box")).toEqual([]);
  });
});

describe("sauna", () => {
  it("SAU-02 clear height: 270 ok, 190 (low module) warn, 175 block", () => {
    expect(run("SAU-02", mod("sauna"))).toEqual([]);
    expect(run("SAU-02", mod("sauna", 190))[0]).toMatchObject({ severity: "warn", measured: 190, required: 200 });
    expect(run("SAU-02", mod("sauna", 175))[0].severity).toBe("block");
    expect(run("SAU-02", mod("workshop", 175))).toEqual([]);
  });
  it("SAU-03 bench depth < 50 warns", () => {
    const b = (d: number) => item({ id: "b", tags: ["sauna-bench"], x1: 180, z1: d });
    expect(run("SAU-03", mod("sauna"), [b(60)])).toEqual([]);
    expect(run("SAU-03", mod("sauna"), [b(40)])[0]).toMatchObject({ severity: "warn", measured: 40 });
  });
  it("SAU-05 a cabin-only sauna module needs the door to swing out; a partitioned module does not", () => {
    const room = mod("sauna");
    expect(run("SAU-05", room)).toHaveLength(1);
    const out = { ...room, openings: room.openings.map((o) => (o.kind === "door" ? { ...o, swing: "out" as const } : o)) };
    expect(run("SAU-05", out)).toEqual([]);
    expect(run("SAU-05", room, [item({ id: "p", tags: ["partition"], top: 210 })])).toEqual([]);
  });
  it("5.12 sauna presets in the low module: SAU-02 warn next to the ANX-02 block", () => {
    const low = moduleCheckInput({ moduleType: "sauna", layoutPreset: "cabin", heightVariant: "low" });
    const v = checkLayout(low.room, low.items).map((x) => `${x.ruleId} ${x.severity}`);
    expect(v).toContain("SAU-02 warn");
    expect(v).toContain("ANX-02 block");
  });
});

describe("summer kitchen", () => {
  const hob = item({ id: "hob", tags: ["hob", "worktop"], x0: 60, x1: 120, z0: 0, z1: 60 });
  const counter = (x0: number, x1: number) => item({ id: `c${x0}`, tags: ["counter", "worktop"], x0, x1, z0: 0, z1: 60 });
  const sink = (x0: number) => item({ id: "sink", tags: ["sink", "worktop"], x0, x1: x0 + 60, z0: 0, z1: 60 });
  it("SUM-01 ≥ 30 cm of counter touching one side of the hob", () => {
    expect(run("SUM-01", mod("summer-kitchen"), [hob, counter(120, 150)])).toEqual([]);
    expect(run("SUM-01", mod("summer-kitchen"), [hob, counter(30, 60)])).toEqual([]);
    expect(run("SUM-01", mod("summer-kitchen"), [hob, counter(120, 140)])[0]).toMatchObject({ severity: "warn", measured: 20 });
    expect(run("SUM-01", mod("summer-kitchen"), [hob, counter(130, 200)])[0].measured).toBe(0);
    expect(run("SUM-01", mod("kitchen"), [hob])).toEqual([]);
  });
  it("SUM-02 ≥ 60 cm between hob and sink", () => {
    expect(run("SUM-02", mod("summer-kitchen"), [hob, sink(180)])).toEqual([]);
    expect(run("SUM-02", mod("summer-kitchen"), [hob, sink(150)])[0]).toMatchObject({ severity: "warn", measured: 30 });
  });
});

describe("workshop, office, bathroom", () => {
  const bench = item({ id: "wb", tags: ["workbench"], x1: 120, z1: 60 });
  it("WSH-01 free depth in front of the workbench (90 / 70), stools ignored", () => {
    expect(run("WSH-01", mod("workshop"), [bench])).toEqual([]);
    const cab = (z0: number) => item({ id: "cab", x0: 0, x1: 45, z0, z1: z0 + 70, top: 90 });
    expect(run("WSH-01", mod("workshop"), [bench, cab(140)])[0]).toMatchObject({ severity: "warn", measured: 80 });
    expect(run("WSH-01", mod("workshop"), [bench, item({ id: "stool", tags: ["seat"], x0: 40, x1: 80, z0: 70, z1: 110 })])).toEqual([]);
  });
  it("OFF-05 ≥ 1.5 m² free in front of the desk (recommend), the chair does not count", () => {
    const desk = item({ id: "desk", tags: ["desk"], x1: 120, z1: 70, top: 74 });
    expect(run("OFF-05", mod("garden-office"), [desk, item({ id: "chair", tags: ["seat"], x0: 30, x1: 90, z0: 80, z1: 140 })])).toEqual([]);
    const v = run("OFF-05", mod("office"), [desk, item({ id: "sofa", x0: 0, x1: 120, z0: 150, z1: 250 })]);
    expect(v[0]).toMatchObject({ severity: "recommend", measured: 120 * 80 });
  });
  it("BTH-10 ≥ 55 cm in front of a tub; BTH-11 shower room ≥ 160 × 200 (recommend)", () => {
    const tub = item({ id: "tub", tags: ["tub"], x1: 170, z1: 80, top: 55 });
    expect(run("BTH-10", mod("bathroom"), [tub])).toEqual([]);
    expect(run("BTH-10", mod("bathroom"), [tub, item({ id: "wc", x0: 0, x1: 40, z0: 120, z1: 180 })])[0].measured).toBe(40);
    expect(run("BTH-11", defaultModuleRoom("bathroom"))).toEqual([]);
    expect(run("BTH-11", rect("bathroom", 150, 250))[0]).toMatchObject({ severity: "recommend", measured: 150 });
  });
});

describe("garage, shop (rule-only room types)", () => {
  it("GAR-01 clear size ≥ 250 × 500; one module fails, two modules in a row pass", () => {
    expect(run("GAR-01", mod("garage"))[0].severity).toBe("block");
    expect(run("GAR-01", rect("garage", 250, 525))).toEqual([]);
    expect(run("GAR-01", rect("garage", 240, 525))[0].measured).toBe(240);
  });
  it("GAR-02 a car needs ≥ 220 clear height", () => {
    const car = item({ id: "car", tags: ["car"], x1: 182, z1: 440, top: 150 });
    expect(run("GAR-02", rect("garage", 250, 525), [car])).toEqual([]);
    expect(run("GAR-02", { ...rect("garage", 250, 525), ceiling: 190 }, [car])[0].severity).toBe("block");
  });
  it("SHP-01 width ≥ 400; SHP-03 exit door ≥ 100 (module door 90 → warn); SHP-02 passage 120 / 90", () => {
    expect(run("SHP-01", mod("shop"))[0]).toMatchObject({ severity: "block", measured: 250 });
    expect(run("SHP-01", rect("shop", 500, 500))).toEqual([]);
    expect(run("SHP-03", mod("shop"))[0]).toMatchObject({ severity: "warn", measured: 90, required: 100 });
    expect(run("SHP-02", mod("shop"), [item({ id: "shelf", x0: 0, x1: 250, z0: 0, z1: 60, top: 180 })])).toEqual([]);
  });
});
