/** 5.22 written parts: materials + DoP, montaj, exploatare, PV recepție, carte tehnică, ghid RNC. */
import { describe, it, expect } from "vitest";
import type { ModuleConfig } from "@/features/design/store";
import { documentsFor } from "./documents";
import { exploatare, intretinere, montaj } from "./exploatare";
import { materialList } from "./materials";
import { carteTehnica, ghidRnc, pvChecks, pvIntro } from "./receptie";
import { SAMPLE_MODULES, SAMPLE_P2 } from "./sample";
import type { PackageInputs } from "./types";

const withF = (foundation: PackageInputs["project"]["foundation"]): PackageInputs => ({ ...SAMPLE_P2, project: { ...SAMPLE_P2.project, foundation } });
const allText = (secs: { title: string; paragraphs: string[]; bullets?: string[] }[]) =>
  secs.flatMap((s) => [s.title, ...s.paragraphs, ...(s.bullets ?? [])]).join("\n");

describe("materialList", () => {
  const list = materialList(SAMPLE_MODULES, SAMPLE_P2.project);
  it("one module on pads: 9 pads, EPDM roof, one window and one door, every line with a DoP reference", () => {
    expect(list.find((l) => l.nameRo.startsWith("Placă prefabricată"))?.quantity).toBe(9);
    expect(list.find((l) => l.priceId === "roof-flat-epdm")?.quantity).toBeCloseTo(10.4, 1);
    expect(list.find((l) => l.priceId === "win-pvc-double")?.quantity).toBe(1);
    expect(list.find((l) => l.priceId === "door-exterior-wood")?.spec).toContain("180 cm");
    for (const l of list) {
      expect(l.dopStandard).toBeTruthy();
      expect(l.quantity).toBeGreaterThan(0);
    }
  });
  it("names come from the app price list where the item exists", () => {
    expect(list.find((l) => l.priceId === "str-osb-18")?.unit).toBe("m²");
    expect(list.filter((l) => l.priceId).length).toBeGreaterThan(10);
    expect(list.filter((l) => /flush|white|galv\.|single-ply/i.test(l.spec))).toEqual([]);
  });
  it("support items follow the foundation variant", () => {
    expect(materialList(SAMPLE_MODULES, withF("screw-piles").project).some((l) => /Pilot metalic/.test(l.nameRo))).toBe(true);
    expect(materialList(SAMPLE_MODULES, withF("concrete").project).some((l) => /Beton C20\/25/.test(l.nameRo))).toBe(true);
    const two = [SAMPLE_MODULES[0], { ...SAMPLE_MODULES[0], col: 1 } as ModuleConfig];
    const p2 = { ...SAMPLE_P2.project, moduleCount: 2, gridCols: 2, builtAreaM2: 18, usableAreaM2: 12.5 };
    expect(materialList(two, p2).find((l) => l.nameRo.startsWith("Placă prefabricată"))?.quantity).toBe(18);
  });
  it("no electrical lines without installation", () => {
    expect(materialList(SAMPLE_MODULES, { ...SAMPLE_P2.project, electrical: false }).some((l) => l.group === "instalatii")).toBe(false);
  });
});

describe("montaj / exploatare", () => {
  it("stage 2 follows the foundation variant a / b / c", () => {
    expect(allText(montaj(SAMPLE_P2))).toMatch(/varianta \(a\)/);
    expect(allText(montaj(withF("screw-piles")))).toMatch(/art\. 295 alin\. 9/);
    expect(allText(montaj(withF("concrete")))).toMatch(/nu se încadrează/);
    expect(allText(montaj(SAMPLE_P2))).toMatch(/art\. 299 alin\. 5/);
  });
  it("maintenance table and art. 530 obligations", () => {
    expect(intretinere(SAMPLE_P2).length).toBeGreaterThanOrEqual(5);
    const t = allText(exploatare(SAMPLE_P2));
    expect(t).toContain("art. 530 alin. 4 și 7");
    expect(t).toContain("1,90 m");
  });
});

describe("PV recepție / carte tehnică / ghid RNC", () => {
  it("PV: beneficiar + constructor, art. 299 (5), project data filled", () => {
    const intro = pvIntro(SAMPLE_P2).join(" ");
    expect(intro).toContain(SAMPLE_P2.client.fullName);
    expect(intro).toContain("art. 299 alin. 5");
    expect(pvChecks(SAMPLE_P2).some((c) => c.text.includes("2,50 m"))).toBe(true);
  });
  it("carte tehnică: 4 chapters (art. 530), lists the 6 sheets; piles add the town-hall answer", () => {
    const ct = carteTehnica(SAMPLE_P2);
    expect(ct.map((c) => c.title[0])).toEqual(["A", "B", "C", "D"]);
    expect(ct[0].items.filter((i) => i.title.startsWith("Planșa"))).toHaveLength(6);
    expect(carteTehnica(withF("screw-piles"))[0].items.some((i) => /Răspunsul scris al primăriei/.test(i.title))).toBe(true);
  });
  it("RNC guide: beneficiary registers (art. 530 (9)); ISC copy until the registry works (art. 298 (6))", () => {
    const t = allText(ghidRnc(SAMPLE_P2));
    expect(t).toContain("art. 530 alin. 9");
    expect(t).toContain("art. 298 alin. 6");
    expect(t).toContain("județul Ilfov");
  });
  it("borderou: no written part of P2 is still 'în pregătire'", () => {
    const planned = documentsFor("P2", "pads").filter((d) => d.status === "planned");
    expect(planned.filter((d) => d.kind === "written")).toEqual([]);
    expect(planned.map((d) => d.id).sort()).toEqual(["details", "electrical", "site-plan"]);
  });
});
