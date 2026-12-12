/** 8.05: each placement principle, on small plans drawn as text (R14 §6 and §8). */
import { describe, expect, it } from "vitest";
import { computeHouseWalls, type HouseCell } from "../houseWalls";
import { brokenPrinciples, planView } from "./planChecks";
import { envelopeRatio, placementFindings, placementScore, PLACEMENT_PRINCIPLES } from "./principles";

const ROOM: Record<string, string> = {
  L: "living", K: "kitchen", H: "hallway", D: "bedroom", B: "bathroom", O: "office", S: "storage", T: "terrace",
};
/** "BHD/KL./.T." → modules; row 0 is north. */
const plan = (text: string): HouseCell[] => text.split("/").flatMap((line, row) =>
  [...line].flatMap((ch, col) => (ROOM[ch] ? [{ row, col, moduleType: ROOM[ch] }] : [])));
const points = (text: string, id: string) =>
  placementFindings(planView(plan(text))).find((f) => f.id === id)?.points ?? 0;
const broken = (text: string) => brokenPrinciples(plan(text), computeHouseWalls(plan(text)));

describe("placement principles", () => {
  it("ids are unique, hard ones weigh more than any soft one", () => {
    expect(new Set(PLACEMENT_PRINCIPLES.map((p) => p.id)).size).toBe(PLACEMENT_PRINCIPLES.length);
    const soft = PLACEMENT_PRINCIPLES.filter((p) => p.kind === "soft").map((p) => p.weight);
    for (const p of PLACEMENT_PRINCIPLES) if (p.kind === "hard") expect(p.weight).toBeGreaterThan(Math.max(...soft));
  });

  // R14 §6: the reference plans
  for (const [id, text] of Object.entries({
    P1: "DB/KL", P2: "BHD/KL./.T.", P3: "BHD/KLD/.T.", P4: "BD./HHD/KL./.T.", P5: ".BDB/.HHD/KLD./.T..", P6: ".BDD./.HHHB/KLLD./.T...",
  })) it(`reference plan ${id} breaks nothing`, () => expect(broken(text)).toEqual([]));

  it("the U of the first Express run fails", () => {
    expect(broken("L....S/K....S/T....O/BDDDBH")).toEqual(
      expect.arrayContaining(["PLC-01", "PLC-08", "PLC-10", "PLC-13", "PLC-14"]));
  });

  for (const [id, good, bad] of [
    ["PLC-01", "BHD/KL.", "BHD/..L/K.."],
    ["PLC-03", "KL/BD", "KB/DL"],
    ["PLC-04", "LLK/BHD", "LKL/BHD"],
    ["PLC-05", "BHD/KLD", ".B./HDL/.K."],
    ["PLC-06", "BHD/KLD", "HDB/LD./K.."],
    ["PLC-06b", "KL/DB", "LKB/DH."],
    ["PLC-08", "DHD/BHD/KL.", "DHD/BLK/D.."],
    ["PLC-10", "BHD/KL.", "HDL/B.K"],
    ["PLC-11", "DB/KL/.T", "TDB/.KL"],
    ["PLC-13", "BHD/KLD", "L....S/K....S/BDDDBH"],
    ["PLC-14", "BHO/KLD", "OBH/DKL"],
    ["PLC-20", "BHD/KLD", "BHDD/KL.."],
    ["PLC-21", "BHD/KL.", "KL./BHD"],
    ["PLC-22", "BHD/KL.", "BHK/.LD"],
    ["PLC-23", "BHD/KL.", "BLD/.K."],
    ["PLC-24", "DB/KL/.T", "DB/KLT"],
    ["PLC-25", "BHD/KLD", "BHHH/KLDD"],
    ["PLC-26", "BHD/KL.", "BLD/KHD"],
    ["PLC-27", "BHD/KL.", "DHB/.LK"],
    ["PLC-28", "BHD/KL.", "DHB/KL."],
    ["PLC-29", "BHD/KL.", "KLD/.HB"],
    ["PLC-30", "DB/KL/.T", "KD/LT/B."],
    ["PLC-31", "BHD/KL.", "BHD/.LK"],
    ["PLC-32", "BHD/KL.", "BHD/OLD/BKD"],
    ["PLC-33", "BHD/KL.", "BHD/LK."],
    ["PLC-40", "BHD/KL.", ".HD/KLB"],
    ["PLC-42", "BHD/KLL", "DHD/KLL/.B."],
    ["PLC-43", "BHD/KL.", "BDH/.KL"],
    ["PLC-44", "SHD/KLB", "BHD/SLK"],
    ["PLC-45", "BHD/KL./.T.", "BHT/KL./D.."],
  ] as const) it(`${id} prefers ${good} to ${bad}`, () => {
    expect(points(good, id)).toBeLessThan(points(bad, id));
  });

  it("PLC-41 a block, not a strip", () => {
    const strip = placementScore(planView(plan("LLLK")), PLACEMENT_PRINCIPLES.filter((p) => p.id === "PLC-41"));
    const block = placementScore(planView(plan("LL/LK")), PLACEMENT_PRINCIPLES.filter((p) => p.id === "PLC-41"));
    expect(block).toBeLessThan(strip);
  });

  it("envelope ratio: 1 for a compact block, 1.86 for the old U", () => {
    expect(envelopeRatio(planView(plan("BHD/KLD")))).toBe(1);
    expect(envelopeRatio(planView(plan("L....S/K....S/.....O/BDDDBH")))).toBeGreaterThan(1.8);
  });

  it("the list is data: a new weight changes the order of two plans", () => {
    const south = planView(plan("BHD/KL./.T.")), east = planView(plan("BHD/KLT"));
    const only = (weight: number) => PLACEMENT_PRINCIPLES.filter((p) => p.id === "PLC-24").map((p) => ({ ...p, weight }));
    expect(placementScore(south, only(5))).toBeLessThan(placementScore(east, only(5)));
    expect(placementScore(south, only(-5))).toBeGreaterThan(placementScore(east, only(-5)));
  });
});
