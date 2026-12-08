import { describe, it, expect } from "vitest";
import { checkPermitRoute, type RouteInputs } from "./route";

const ruralHouse: Partial<RouteInputs> = {
  kind: "house",
  levels: "P",
  basement: false,
  grossAreaM2: 120,
  setting: "rural-intravilan",
  protectedZone: false,
  metropolitanZone: false,
  annexHeightM: 0,
  annexLightweight: false,
};

const house = (p: Partial<RouteInputs>) => checkPermitRoute({ ...ruralHouse, ...p });

describe("checkPermitRoute — house (art. 294 (2) a) (ii) / art. 259)", () => {
  it("rural intravilan P ≤ 150 m² → notification", () => {
    const r = house({});
    expect(r.route).toBe("notification");
    expect(r.articles[0]).toContain("pct. (ii)");
    expect(r.notes).toContain("cuDecides");
  });

  it("150 m² exactly is still notification, 150.01 is AC", () => {
    expect(house({ grossAreaM2: 150 }).route).toBe("notification");
    const over = house({ grossAreaM2: 150.01 });
    expect(over.route).toBe("ac");
    expect(over.reasons).toEqual(["areaOver150"]);
    expect(over.articles[0]).toBe("art. 259");
  });

  it("D+P (semi-basement) qualifies, a full basement does not", () => {
    expect(house({ levels: "D+P" }).route).toBe("notification");
    expect(house({ basement: true }).reasons).toEqual(["basement"]);
  });

  it.each(["P+M", "P+1", "P+2+"] as const)("%s → AC (levels)", (levels) => {
    const r = house({ levels });
    expect(r.route).toBe("ac");
    expect(r.reasons).toEqual(["levels"]);
  });

  it("urban and extravilan → AC", () => {
    expect(house({ setting: "urban" }).reasons).toEqual(["notRural"]);
    expect(house({ setting: "extravilan" }).route).toBe("ac");
  });

  it("protected zone → AC", () => {
    expect(house({ protectedZone: true }).reasons).toEqual(["protectedZone"]);
  });

  it("lists every failing condition, not just the first", () => {
    const r = house({ setting: "urban", levels: "P+1", grossAreaM2: 200, basement: true });
    expect(r.reasons).toEqual(["notRural", "basement", "levels", "areaOver150"]);
  });

  it("metropolitan-zone commune: house stays notification, with the KB §3.1 note", () => {
    const r = house({ metropolitanZone: true });
    expect(r.route).toBe("notification");
    expect(r.notes).toContain("metropolitanHouse");
    expect(house({}).notes).not.toContain("metropolitanHouse");
  });

  it("metropolitan answer is not needed for a house", () => {
    const { metropolitanZone: _m, ...rest } = ruralHouse;
    expect(checkPermitRoute(rest).route).toBe("notification");
  });

  it("missing answers → unknown with the list", () => {
    const r = checkPermitRoute({ kind: "house", levels: "P", grossAreaM2: 100 });
    expect(r.route).toBe("unknown");
    expect(r.missing).toEqual(["basement", "setting", "protectedZone"]);
    expect(checkPermitRoute({}).missing).toEqual(["kind"]);
  });

  it("a known disqualifier gives AC even with other answers missing", () => {
    const r = checkPermitRoute({ kind: "house", setting: "urban" });
    expect(r.route).toBe("ac");
    expect(r.missing).toEqual([]);
  });

  it("zero / NaN area counts as missing", () => {
    expect(house({ grossAreaM2: 0 }).missing).toEqual(["grossAreaM2"]);
    expect(house({ grossAreaM2: NaN }).route).toBe("unknown");
  });
});

describe("checkPermitRoute — annex (art. 299 (2) c) / art. 294 (2) a) (i))", () => {
  const annex = (p: Partial<RouteInputs>) =>
    checkPermitRoute({
      kind: "annex",
      grossAreaM2: 18,
      setting: "rural-intravilan",
      protectedZone: false,
      metropolitanZone: false,
      annexHeightM: 2.4,
      annexLightweight: true,
      ...p,
    });

  it("≤ 20 m², ≤ 2.5 m, lightweight → no formalities", () => {
    const r = annex({});
    expect(r.route).toBe("none");
    expect(r.articles[0]).toBe("art. 299 alin. (2) lit. c)");
  });

  it("20 m² and 2.5 m exactly are still none; above → notification", () => {
    expect(annex({ grossAreaM2: 20, annexHeightM: 2.5 }).route).toBe("none");
    expect(annex({ grossAreaM2: 20.5 }).route).toBe("notification");
    expect(annex({ annexHeightM: 2.6 }).route).toBe("notification");
    expect(annex({ annexLightweight: false }).route).toBe("notification");
  });

  it("50 m² is notification, above is AC", () => {
    expect(annex({ grossAreaM2: 50, annexLightweight: false }).route).toBe("notification");
    expect(annex({ grossAreaM2: 51 }).reasons).toEqual(["annexOver50"]);
  });

  it("metropolitan-zone commune: annex 20–50 m² cannot be notified (KB §3.1)", () => {
    const r = annex({ grossAreaM2: 40, metropolitanZone: true });
    expect(r.route).toBe("ac");
    expect(r.reasons).toEqual(["annexMetropolitan"]);
  });

  it("metropolitan answer missing for a 20–50 m² annex → unknown", () => {
    const r = annex({ grossAreaM2: 40, metropolitanZone: undefined });
    expect(r.route).toBe("unknown");
    expect(r.missing).toEqual(["metropolitanZone"]);
  });

  it("small annex with unknown structure: notification route + 'maybe none' note", () => {
    const r = annex({ annexLightweight: undefined });
    expect(r.route).toBe("notification");
    expect(r.notes).toContain("annexMaybeNoFormalities");
  });

  it("protected zone: lightweight small annex stays none with heritage note, others AC", () => {
    const small = annex({ protectedZone: true });
    expect(small.route).toBe("none");
    expect(small.notes).toContain("heritageRulesApply");
    expect(annex({ protectedZone: true, grossAreaM2: 40 }).route).toBe("ac");
  });

  it("urban annex → AC", () => {
    expect(annex({ setting: "urban" }).route).toBe("ac");
  });
});

describe("5.12 annex route: type, attached / detached, F2, N2, commercial (R3 §7)", () => {
  const base: Partial<RouteInputs> = {
    kind: "annex", grossAreaM2: 9, setting: "rural-intravilan", protectedZone: false,
    metropolitanZone: false, annexHeightM: 2.5, annexLightweight: true, attached: false,
  };
  const annex = (p: Partial<RouteInputs>) => checkPermitRoute({ ...base, ...p });

  it("F2: demountable terrace / pergola → none by art. 299 (2) b) 4, also in town and above 20 m²", () => {
    for (const setting of ["urban", "rural-intravilan", "extravilan"] as const) {
      const r = annex({ annexType: "terrace-pergola", setting, grossAreaM2: 30, annexHeightM: 3, fixedRoof: false });
      expect(r.route).toBe("none");
      expect(r.articles[0]).toBe("art. 299 alin. (2) lit. b) pct. 4");
      expect(r.reasons).toEqual(["terracePergolaNoFormalities"]);
      expect(r.notes).toContain("terracePergolaLimits");
    }
  });

  it("F2 is excluded in protected zones and needs 'demountable'", () => {
    expect(annex({ annexType: "terrace-pergola", setting: "urban", protectedZone: true, fixedRoof: false }).route).toBe("ac");
    expect(annex({ annexType: "terrace-pergola", setting: "urban", annexLightweight: false, fixedRoof: false }).route).toBe("ac");
    const unsure = annex({ annexType: "terrace-pergola", setting: "urban", annexLightweight: undefined, fixedRoof: false });
    expect(unsure.route).toBe("ac");
    expect(unsure.notes).toContain("terracePergolaMaybeNone");
  });

  it("F2 attached to the house (pergola on the wall) is still F2", () => {
    expect(annex({ annexType: "terrace-pergola", attached: true, fixedRoof: false }).route).toBe("none");
  });

  it("attached summer kitchen / sauna / office = extension → AC (art. 259 (2) b), (3))", () => {
    for (const annexType of ["summer-kitchen", "sauna", "garden-office", "shed-workshop", "gazebo"] as const) {
      const r = annex({ annexType, attached: true });
      expect(r.route).toBe("ac");
      expect(r.reasons).toEqual(["attachedExtension"]);
      expect(r.articles[0]).toBe("art. 259 alin. (2) lit. b), alin. (3)");
    }
  });

  it("N2: attached bathroom / technical ≤ 25 m² → notification by art. 294 (2) b) (x), also in town", () => {
    for (const annexType of ["bathroom", "technical"] as const) {
      const r = annex({ annexType, attached: true, setting: "urban", annexLightweight: false, annexHeightM: 3 });
      expect(r.route).toBe("notification");
      expect(r.articles[0]).toBe("art. 294 alin. (2) lit. b) pct. (x)");
      expect(r.notes).toContain("sanitaryTechnicalNewModule");
    }
  });

  it("N2 edges: exactly 25 m² ok, 25.5 → AC, protected zone → AC, unknown zone / area / type → unknown", () => {
    expect(annex({ annexType: "bathroom", attached: true, grossAreaM2: 25 }).route).toBe("notification");
    expect(annex({ annexType: "bathroom", attached: true, grossAreaM2: 25.5 }).reasons).toEqual(["sanitaryTechnicalOver25"]);
    expect(annex({ annexType: "technical", attached: true, protectedZone: true }).reasons).toEqual(["protectedZone"]);
    expect(annex({ annexType: "technical", attached: true, protectedZone: undefined }).missing).toEqual(["protectedZone"]);
    expect(annex({ annexType: "technical", attached: true, grossAreaM2: undefined }).missing).toEqual(["grossAreaM2"]);
    expect(annex({ annexType: undefined, attached: true }).missing).toEqual(["annexType"]);
  });

  it("detached bathroom follows F1 / N1 (N2 is only for existing buildings)", () => {
    expect(annex({ annexType: "bathroom" }).route).toBe("none");
    expect(annex({ annexType: "bathroom", annexLightweight: false }).route).toBe("notification");
    expect(annex({ annexType: "bathroom", setting: "urban" }).route).toBe("ac");
  });

  it("commercial use → AC whatever else is true", () => {
    const r = annex({ annexType: "summer-kitchen", commercialUse: true });
    expect(r.route).toBe("ac");
    expect(r.reasons).toEqual(["commercialUse"]);
    expect(annex({ annexType: "terrace-pergola", commercialUse: true, setting: "urban" }).route).toBe("ac");
  });

  it("metropolitan zone excludes N1 only, not F1", () => {
    expect(annex({ metropolitanZone: true }).route).toBe("none");
    const n1 = annex({ metropolitanZone: true, annexLightweight: false });
    expect(n1.route).toBe("ac");
    expect(n1.reasons).toEqual(["annexMetropolitan"]);
  });

  it("standard module (3.30 m) misses F1 → notification + 'use the low module' note; low module (2.5 m) → none", () => {
    const std = annex({ annexHeightM: 3.0 });
    expect(std.route).toBe("notification");
    expect(std.notes).toContain("lowModuleHeight");
    expect(annex({ annexHeightM: 2.5 }).route).toBe("none");
    expect(annex({ annexHeightM: 3.0, grossAreaM2: 30 }).notes).not.toContain("lowModuleHeight");
  });

  it("sauna / workshop / office / gym: F1 or N1 with the 'and the like' ❓ note; summer kitchen without it", () => {
    for (const annexType of ["sauna", "shed-workshop", "garden-office", "gym", "garage"] as const) {
      expect(annex({ annexType }).notes).toContain("annexUseUnclear");
    }
    // 5.13: garages are named in art. 294 (2) a) (i) → no ❓ on N1, still ❓ on F1
    expect(annex({ annexType: "garage", annexLightweight: false }).route).toBe("notification");
    expect(annex({ annexType: "garage", annexLightweight: false }).notes).not.toContain("annexUseUnclear");
    expect(annex({ annexType: "shed-workshop", annexLightweight: false }).notes).toContain("annexUseUnclear");
    expect(annex({ annexType: "summer-kitchen" }).notes).not.toContain("annexUseUnclear");
    expect(annex({ annexType: "sauna", setting: "urban" }).notes).not.toContain("annexUseUnclear");
  });

  it("attached not answered → evaluated as detached + a note asking it", () => {
    const r = annex({ attached: undefined });
    expect(r.route).toBe("none");
    expect(r.notes).toContain("attachedAsk");
    expect(annex({}).notes).not.toContain("attachedAsk");
  });

  it("every result keeps the urbanism-certificate caveat (art. 257)", () => {
    const all = [
      annex({}), annex({ attached: true, annexType: "sauna" }), annex({ attached: true, annexType: "bathroom" }),
      annex({ annexType: "terrace-pergola", setting: "urban" }), annex({ commercialUse: true }),
    ];
    for (const r of all) {
      expect(r.notes[0]).toBe("cuDecides");
      expect(r.articles).toContain("art. 257");
    }
  });
});

describe("5.13 route.ts corrections from 2.15 (R3 §6d)", () => {
  const base: Partial<RouteInputs> = {
    kind: "annex", grossAreaM2: 9, setting: "rural-intravilan", protectedZone: false,
    metropolitanZone: false, annexHeightM: 2.5, annexLightweight: true, attached: false,
  };
  const annex = (p: Partial<RouteInputs>) => checkPermitRoute({ ...base, ...p });

  it("#1 F2 needs 'no fixed roof': a covered terrace of any area is not F2 (art. 299 (2) b) 4 vs c))", () => {
    for (const grossAreaM2 of [9, 20, 30, 60]) {
      const covered = annex({ annexType: "terrace-pergola", setting: "urban", grossAreaM2, fixedRoof: true });
      expect(covered.route).toBe("ac");
      expect(covered.reasons).not.toContain("terracePergolaNoFormalities");
      expect(covered.notes).not.toContain("terracePergolaMaybeNone");
    }
    // covered, rural, small, light, low → F1 (art. 299 (2) c) names covered terraces), not F2
    const f1 = annex({ annexType: "terrace-pergola", fixedRoof: true });
    expect(f1.route).toBe("none");
    expect(f1.articles[0]).toBe("art. 299 alin. (2) lit. c)");
    // covered, rural, 30 m² → N1
    expect(annex({ annexType: "terrace-pergola", fixedRoof: true, grossAreaM2: 30 }).route).toBe("notification");
  });

  it("#1 roof not answered: no F2, the note asks about it", () => {
    const r = annex({ annexType: "terrace-pergola", setting: "urban", grossAreaM2: 30 });
    expect(r.route).toBe("ac");
    expect(r.notes).toContain("terracePergolaMaybeNone");
    expect(annex({ annexType: "terrace-pergola", setting: "urban", fixedRoof: false }).route).toBe("none");
  });

  it("#2 detached F1 / N1 carry the cumulative-area note; AC, F2 and N2 do not", () => {
    expect(annex({}).notes).toContain("cumulativeArea");
    expect(annex({ annexLightweight: false }).notes).toContain("cumulativeArea");
    expect(annex({ setting: "urban" }).notes).not.toContain("cumulativeArea");
    expect(annex({ annexType: "terrace-pergola", fixedRoof: false, setting: "urban" }).notes).not.toContain("cumulativeArea");
    expect(annex({ annexType: "bathroom", attached: true }).notes).not.toContain("cumulativeArea");
  });

  it("#3 garage on N1 has no 'and the like' note (named in art. 294 (2) a) (i))", () => {
    const n1 = annex({ annexType: "garage", annexLightweight: false });
    expect(n1.route).toBe("notification");
    expect(n1.notes).not.toContain("annexUseUnclear");
    expect(annex({ annexType: "garage" }).notes).toContain("annexUseUnclear");
  });

  it("#4 attached bathroom > 25 m² or attached summer kitchen: still AC, with the art. 294 (2) b) (iv) note", () => {
    const bath = annex({ annexType: "bathroom", attached: true, grossAreaM2: 30 });
    expect(bath.route).toBe("ac");
    expect(bath.notes).toEqual(["cuDecides", "kitchenBathExtension"]);
    const kitchen = annex({ annexType: "summer-kitchen", attached: true });
    expect(kitchen.route).toBe("ac");
    expect(kitchen.notes).toContain("kitchenBathExtension");
    expect(annex({ annexType: "technical", attached: true, grossAreaM2: 30 }).notes).not.toContain("kitchenBathExtension");
    expect(annex({ annexType: "sauna", attached: true }).notes).not.toContain("kitchenBathExtension");
  });
});
