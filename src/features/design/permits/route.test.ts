import { describe, it, expect } from "vitest";
import { checkPermitRoute, type RouteInputs } from "./route";

const ruralHouse: RouteInputs = {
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
