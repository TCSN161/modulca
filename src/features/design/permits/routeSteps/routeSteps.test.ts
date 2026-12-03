import { describe, expect, it } from "vitest";
import { checkPermitRoute, type RouteInputs } from "../route";
import { ROUTE_STEPS, ROUTE_STEPS_DISCLAIMER, stepRouteKey, type StepRouteKey, type StepText } from "./index";

const LANGS = ["ro", "en", "nl"] as const;
const KEYS: StepRouteKey[] = ["F1", "F2", "N1", "N2", "NH", "AC"];

const filled = (x: StepText) => LANGS.every((l) => x[l].trim().length > 0);

const annex: Partial<RouteInputs> = {
  kind: "annex",
  annexType: "summer-kitchen",
  grossAreaM2: 18,
  setting: "rural-intravilan",
  protectedZone: false,
  metropolitanZone: false,
  annexHeightM: 2.5,
  annexLightweight: true,
  attached: false,
  commercialUse: false,
};

describe("route step texts", () => {
  it.each(KEYS)("%s has steps with title, text, who and articles in RO, EN, NL", (key) => {
    const steps = ROUTE_STEPS[key];
    expect(steps.length).toBeGreaterThan(0);
    expect(new Set(steps.map((s) => s.id)).size).toBe(steps.length);
    for (const s of steps) {
      const texts = [s.title, s.text, s.who, ...s.documents, s.deadline, s.fee].filter((x): x is StepText => !!x);
      expect(texts.every(filled), `${key}.${s.id}`).toBe(true);
      expect(s.documents.length, `${key}.${s.id}`).toBeGreaterThan(0);
      expect(s.articles.length, `${key}.${s.id}`).toBeGreaterThan(0);
    }
  });

  it("states fees as rules, never as amounts", () => {
    const fees = KEYS.flatMap((k) => ROUTE_STEPS[k]).flatMap((s) => (s.fee ? LANGS.map((l) => s.fee![l]) : []));
    for (const fee of fees) expect(fee).not.toMatch(/€|\blei\b|\bRON\b|\bEUR\b|%/);
  });

  it("says the certificate and the town hall decide", () => {
    expect(filled(ROUTE_STEPS_DISCLAIMER)).toBe(true);
    expect(ROUTE_STEPS_DISCLAIMER.ro).toMatch(/certificatul de urbanism și primăria/);
  });

  it.each<[StepRouteKey, Partial<RouteInputs>]>([
    ["F1", annex],
    ["F2", { ...annex, annexType: "terrace-pergola", fixedRoof: false }],
    ["N1", { ...annex, annexLightweight: false }],
    ["N2", { ...annex, annexType: "bathroom", attached: true }],
    ["NH", { kind: "house", levels: "P", basement: false, grossAreaM2: 90, setting: "rural-intravilan", protectedZone: false }],
    ["AC", { ...annex, commercialUse: true }],
  ])("maps a route result to %s", (key, inputs) => {
    expect(stepRouteKey(checkPermitRoute(inputs))).toBe(key);
  });

  it("has no step list while the route is unknown", () => {
    expect(stepRouteKey(checkPermitRoute({}))).toBeNull();
  });
});
