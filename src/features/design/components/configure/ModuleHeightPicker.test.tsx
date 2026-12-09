import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import ModuleHeightPicker from "./ModuleHeightPicker";
import { useDesignStore, type ModuleConfig } from "../../store";
import { moduleCheckInput } from "../../rules/adapt";

const mod = (moduleType: string): ModuleConfig => ({
  row: 0, col: 0, moduleType, label: moduleType.toUpperCase(), layoutPreset: "", floorFinish: "oak", wallColor: "alabaster",
  furnitureOverrides: {}, wallConfigs: { north: "solid", south: "door", east: "solid", west: "solid" },
});

function renderPicker(m: ModuleConfig) {
  return render(
    <NextIntlClientProvider locale="ro" messages={ro}>
      <ModuleHeightPicker mod={m} />
    </NextIntlClientProvider>,
  );
}

describe("5.12 module height (low ≤ 2.5 m variant)", () => {
  beforeEach(() => useDesignStore.setState({ modules: [mod("workshop")] }));

  it("annex: standard is the default, the note with the comfort recommendation is shown", () => {
    renderPicker(mod("workshop"));
    expect(screen.getByRole("radio", { checked: true }).textContent).toContain("standard (3,30 m total");
    const note = screen.getByTestId("low-module-note").textContent!;
    expect(note).toContain("art. 299");
    expect(note).toContain("recomandăm modulul mediu");
    expect(note).toContain("F-NOT_01");
  });

  it("choosing low stores heightVariant; the checker then uses a 190 cm ceiling", () => {
    renderPicker(mod("workshop"));
    fireEvent.click(screen.getByRole("radio", { name: /^Jos \(/ }));
    const saved = useDesignStore.getState().modules[0];
    expect(saved.heightVariant).toBe("low");
    expect(moduleCheckInput(saved).room.ceiling).toBe(190);
  });

  it("5.28: the next taller option is always recommended (low → sunk → medium); tall gets none", () => {
    renderPicker({ ...mod("workshop"), heightVariant: "low" });
    expect(screen.getByTestId("height-recommended").closest("button")!.textContent).toContain("Jos îngropat");
    expect(screen.getByTestId("height-recommend-text").textContent).toContain("2,20 m liber");
  });

  it("5.28: sunk on a sauna recommends the medium module; choosing sunk stores it (220 cm ceiling)", () => {
    renderPicker({ ...mod("sauna"), heightVariant: "sunk" });
    expect(screen.getByTestId("height-recommended").closest("button")!.textContent).toContain("Mediu");
    fireEvent.click(screen.getByRole("radio", { name: /Jos îngropat/ }));
    expect(moduleCheckInput({ ...mod("sauna"), heightVariant: "sunk" }).room.ceiling).toBe(220);
  });

  it("5.28: standard (tall) has no recommendation badge", () => {
    renderPicker(mod("workshop"));
    expect(screen.queryByTestId("height-recommended")).toBeNull();
  });

  it("sauna on low: warns that it is not recommended", () => {
    renderPicker({ ...mod("sauna"), heightVariant: "low" });
    expect(screen.getByTestId("low-not-for-type")).toBeTruthy();
  });

  it("house rooms do not get the option; old projects (no field) stay standard", () => {
    const { container } = renderPicker(mod("bedroom"));
    expect(container.textContent).toBe("");
    expect(moduleCheckInput(mod("bedroom")).room.ceiling).toBe(270);
  });
});
