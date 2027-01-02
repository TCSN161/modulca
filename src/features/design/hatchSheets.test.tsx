// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { buildModules } from "./landSync";
import { findStartModel } from "@/features/guest-project/startUse";
import TechnicalDrawing from "./components/technical/TechnicalDrawing";

afterEach(cleanup);

const [cafe] = buildModules(findStartModel("takeaway-coffee")!.cells, { floor: "oak", wall: "alabaster" });
const sheet = (drawingType: string, module = cafe) => render(<TechnicalDrawing module={module} allModules={[module]} drawingType={drawingType} lang="ro" />).container;
const office = { ...cafe, moduleType: "office", label: "OFFICE", layoutPreset: undefined as unknown as string };

describe("the serving hatch on the technical sheets", () => {
  it.each(["combined-plan", "floor-plan"])("%s: an open gap with a shelf, not a window", (type) => {
    expect(sheet(type).querySelectorAll('[data-opening="hatch"]')).toHaveLength(1);
    expect(sheet(type, office).querySelectorAll('[data-opening="hatch"]')).toHaveLength(0);
  });

  it("the façade shows the raised flap and names it", () => {
    const c = sheet("front-elevation");
    expect(c.querySelectorAll('[data-testid="hatch"]')).toHaveLength(1);
    expect(c.textContent).toContain("Trapă de servire");
    expect(sheet("front-elevation", office).querySelector('[data-testid="hatch"]')).toBeNull();
  });

  it("the section shows flap and shelf when the hatch is in a wall it cuts", () => {
    expect(sheet("section-aa").querySelector('[data-testid="hatch"]')).toBeNull();
    const turned = { ...cafe, wallConfigs: { ...cafe.wallConfigs, south: "solid" as const, west: "window" as const } };
    expect(sheet("section-aa", turned).querySelectorAll('[data-testid="hatch"]')).toHaveLength(2);
  });

  it("the ticket booth keeps its glass under the flap", () => {
    const booth = { ...cafe, layoutPreset: "ticket-booth" };
    const glass = (m: typeof cafe) => sheet("front-elevation", m).querySelectorAll('rect[fill="#E3EEF5"]').length;
    expect([glass(booth), glass(cafe)]).toEqual([1, 0]);
    expect(sheet("front-elevation", booth).querySelectorAll('[data-testid="hatch"]')).toHaveLength(1);
  });
});
