// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import ConfigPanel from "./ConfigPanel";
import { useDesignStore, type ModuleConfig } from "../../store";
import { buildModules } from "../../landSync";
import { findStartModel } from "@/features/guest-project/startUse";

const BARBER = buildModules(findStartModel("barber-shop")!.cells, { floor: "oak", wall: "alabaster" });

const bedroom: ModuleConfig = {
  row: 0, col: 0, moduleType: "bedroom", label: "Bedroom 1", layoutPreset: "rest",
  floorFinish: "oak", wallColor: "alabaster", furnitureOverrides: {},
  wallConfigs: { north: "solid", south: "door", east: "window", west: "window" },
};

describe("ConfigPanel preset list", () => {
  afterEach(cleanup);

  it("keeps a non-fitting preset listed, with its reason, after another one is picked", () => {
    useDesignStore.setState({ modules: [bedroom] });
    render(
      <NextIntlClientProvider locale="ro" messages={ro}>
        <ConfigPanel moduleRow={0} moduleCol={0} />
      </NextIntlClientProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /^Canapea-pat/ }));
    expect(useDesignStore.getState().modules[0].layoutPreset).not.toBe("rest");

    const rest = screen.getByRole("button", { name: /^Odihnă(?!, compact)/ });
    expect(rest.textContent).toContain("perete plin");
    expect(rest.textContent).toMatch(/est|vest/);

    fireEvent.click(rest);
    expect(useDesignStore.getState().modules[0].layoutPreset).toBe("rest");
  });

  it("timber panelling can be picked for a room and says where it must not go", () => {
    useDesignStore.setState({ modules: [bedroom] });
    render(
      <NextIntlClientProvider locale="ro" messages={ro}>
        <ConfigPanel moduleRow={0} moduleCol={0} />
      </NextIntlClientProvider>,
    );
    const pick = () => screen.queryByRole("button", { name: /lambriu din lemn/i });
    if (!pick()) for (const b of screen.getAllByRole("button")) { if (pick()) break; if (/finisaj|material/i.test(b.textContent ?? "")) fireEvent.click(b); }
    expect(screen.queryByTestId("lining-note")).toBeNull();
    fireEvent.click(pick()!);
    expect(useDesignStore.getState().modules[0].wallColor).toBe("timber-panelling");
    expect(screen.getByTestId("lining-note").textContent).toContain("duș");
  });

  it("the layout in use carries no remark when the room check finds nothing with the real doors", () => {
    useDesignStore.setState({ modules: BARBER });
    render(
      <NextIntlClientProvider locale="ro" messages={ro}>
        <ConfigPanel moduleRow={BARBER[1].row} moduleCol={BARBER[1].col} />
      </NextIntlClientProvider>,
    );
    const inUse = screen.getByRole("button", { name: /^Două scaune de frizerie/ });
    expect(inUse.textContent).toContain("✓");
    expect(inUse.textContent).not.toContain("⚠");
  });
});
