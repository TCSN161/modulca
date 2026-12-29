import { describe, it, expect } from "vitest";
import { MODULE_HEIGHTS } from "@/features/design/annex/moduleHeight";
import { getSystemPrompt } from "./engine";
import { CATUC_FACTS, isCatucAware, isCatucQuestion, isPreCatucContent } from "./catucFacts";

describe("CATUC facts block (BUG-ST13)", () => {
  it("states in-force date, repeal and the key articles", () => {
    for (const s of ["25.08.2026", "Legea 50/1991", "Legea 350/2001", "art. 294(2)(a)(ii)", "art. 296(1)(a)", "art. 298(3)", "art. 299", "art. 309(1)", "PAC", "DTAC"]) {
      expect(CATUC_FACTS).toContain(s);
    }
    expect(CATUC_FACTS).toContain("Informativ, nu consultanță juridică");
  });

  it("states the art. 301 regularisation rules and marks the bills as not in force", () => {
    for (const s of ["art. 301(2)", "NO deadline to apply", "until 25.08.2027", "art. 301(11)", "art. 301(12)", "862/14.10.2026", "art. 279(1)"]) {
      expect(CATUC_FACTS).toContain(s);
    }
    expect(CATUC_FACTS).toContain("Never give 25.08.2027 as a deadline for Case A");
    const bills = CATUC_FACTS.indexOf("NOT LAW, not in force");
    expect(bills).toBeGreaterThan(-1);
    for (const b of ["L597/2026", "L638/2026"]) expect(CATUC_FACTS.indexOf(b)).toBeGreaterThan(bills);
  });

  it("annexes: rural only, and the standard module is over the 2.5 m limit", () => {
    for (const s of ["ONLY IN RURAL AREAS", "art. 294(2)(a)(i)", "In a town or city", "does NOT meet the 2.5 m limit"]) expect(CATUC_FACTS).toContain(s);
    // the heights told to the model are those of the product
    expect(MODULE_HEIGHTS.standard.totalM).toBeCloseTo(3.3);
    expect(MODULE_HEIGHTS.sunk.totalM).toBeCloseTo(2.5);
    for (const tier of ["free", "premium", "architect"]) {
      const p = getSystemPrompt(tier);
      expect(p).toContain("standard module 2.70m clear inside, 3.30m in total");
      expect(p).not.toMatch(/CLT or timber|CLT\/timber|SIP panels/);
    }
  });

  it("asks for all three annex cases, notification included, when the locality is unknown", () => {
    const facts = CATUC_FACTS;
    expect(facts).toContain("give all THREE cases");
    expect(facts).toMatch(/\(2\) village, taller than 2\.5 m[^;]*→ notification, not a permit/);
  });

  it("adds up the two notification terms and keeps the studies for houses only", () => {
    expect(CATUC_FACTS).toContain("15 calendar days AFTER those 15 working days have ended");
    expect(CATUC_FACTS).toContain("do not say they are mandatory for the notification of an outbuilding");
  });

  it("detects CATUC / permit questions with or without diacritics", () => {
    expect(isCatucQuestion("Ce spune CATUC (Legea 169/2026) despre o casă modulară?")).toBe(true);
    expect(isCatucQuestion("Am nevoie de autorizație de construire?")).toBe(true);
    expect(isCatucQuestion("Pot face doar notificare la primărie?")).toBe(true);
    expect(isCatucQuestion("Do I need a building permit in Romania?")).toBe(true);
    expect(isCatucQuestion("Cum regularizez o anexă de 40 mp?")).toBe(true);
    expect(isCatucQuestion("Minimum bedroom size?")).toBe(false);
  });

  it("treats catuc-tagged articles as CATUC-aware and flags old-law text", () => {
    expect(isCatucAware({ tags: ["catuc", "romania"] })).toBe(true);
    expect(isCatucAware({ tags: ["permit", "romania"] })).toBe(false);
    expect(isPreCatucContent({ tags: ["permit"] }, "Conform Legea 50/1991, DTAC ...")).toBe(true);
    expect(isPreCatucContent({ tags: ["catuc"] }, "PAC (fostul DTAC)")).toBe(false);
    expect(isPreCatucContent({ tags: ["permit"] }, "Room sizes per Neufert")).toBe(false);
  });
});
