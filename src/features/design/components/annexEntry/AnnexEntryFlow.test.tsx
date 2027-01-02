import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";

const { mockPush } = vi.hoisted(() => ({ mockPush: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));

import AnnexEntryFlow from "./AnnexEntryFlow";
import { useDesignStore } from "../../store";
import { useLandStore } from "@/features/land/store";

const renderFlow = () =>
  render(
    <NextIntlClientProvider locale="ro" messages={ro}>
      <AnnexEntryFlow projectId="p1" onBack={() => {}} />
    </NextIntlClientProvider>,
  );

describe("5.17 AnnexEntryFlow", () => {
  beforeEach(() => {
    localStorage.clear();
    mockPush.mockReset();
    useLandStore.setState(useLandStore.getInitialState(), true);
    useDesignStore.setState(useDesignStore.getInitialState(), true);
  });

  it("type → height → preset → module placed, Design step opened", () => {
    renderFlow();
    expect(screen.getByText("Ce fel de anexă vrei?")).toBeTruthy();
    for (const k of ["garage", "bathroom", "technical", "gym"]) expect((screen.getByTestId(`annex-type-${k}`) as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(screen.getByTestId("annex-type-shed-workshop"));

    fireEvent.click(screen.getByTestId("annex-height-low"));
    expect(screen.getByTestId("annex-height-low").getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByTestId("annex-height-next"));

    const create = screen.getByTestId("annex-create") as HTMLButtonElement;
    expect(create.disabled).toBe(true);
    expect(screen.getByText("Magazie de grădină")).toBeTruthy();
    fireEvent.click(screen.getByTestId("annex-preset-garden-shed"));
    fireEvent.click(create);

    expect(useDesignStore.getState().modules[0]).toMatchObject({ moduleType: "workshop", layoutPreset: "garden-shed", heightVariant: "low" });
    expect(mockPush).toHaveBeenCalledWith("/project/p1/design");
  });

  it("a type with a ready model: type → height → the whole model, with its papers", () => {
    for (const [kind, type, count, paper] of [["gym", "garden-office", 2, "790"], ["garage", "gazebo", 2, "790"], ["technical", "workshop", 1, "890"], ["bathroom", "bathroom", 1, "890"]] as const) {
      const { unmount } = renderFlow();
      fireEvent.click(screen.getByTestId(`annex-type-${kind}`));
      fireEvent.click(screen.getByTestId("annex-height-medium"));
      fireEvent.click(screen.getByTestId("annex-height-next"));
      expect(screen.getByTestId("annex-model").querySelector("img")?.getAttribute("src"), kind).toMatch(/images\/plans/);
      expect(screen.getByTestId("annex-papers").textContent, kind).toMatch(new RegExp(`Cu notificare.*${paper}`));
      fireEvent.click(screen.getByTestId("annex-create"));
      const { modules } = useDesignStore.getState();
      expect(modules.map((m) => [m.moduleType, m.heightVariant]), kind).toEqual(Array(count).fill([type, "medium"]));
      unmount();
    }
  });

  it("sauna: the low module cannot be chosen", () => {
    renderFlow();
    fireEvent.click(screen.getByTestId("annex-type-sauna"));
    expect((screen.getByTestId("annex-height-low") as HTMLButtonElement).disabled).toBe(true);
  });

  it("nothing is chosen for the person: each height shows its papers and price, Continue waits", () => {
    renderFlow();
    fireEvent.click(screen.getByTestId("annex-type-gazebo"));
    for (const v of ["low", "sunk", "medium", "standard"]) expect(screen.getByTestId(`annex-height-${v}`).getAttribute("aria-checked")).toBe("false");
    expect((screen.getByTestId("annex-height-next") as HTMLButtonElement).disabled).toBe(true);
    const papers = (v: string) => (screen.getByTestId(`annex-height-papers-${v}`).textContent ?? "").replace(/\u00a0/g, " ");
    expect(papers("sunk")).toBe("Fără formalitățidosar 149 €");
    expect(papers("standard")).toBe("Cu notificaredosar 690 €, cu semnături estimate");
    fireEvent.click(screen.getByTestId("annex-height-sunk"));
    expect((screen.getByTestId("annex-height-next") as HTMLButtonElement).disabled).toBe(false);
  });

  it("shed and workshop: two prices at the height, one after the layout", () => {
    renderFlow();
    fireEvent.click(screen.getByTestId("annex-type-shed-workshop"));
    expect(screen.getByTestId("annex-height-papers-low").textContent).toMatch(/Magazie: Fără formalități.*149.*Atelier: Cu notificare.*790/);
    fireEvent.click(screen.getByTestId("annex-height-low"));
    fireEvent.click(screen.getByTestId("annex-height-next"));
    fireEvent.click(screen.getByTestId("annex-preset-garden-shed"));
    expect(screen.getByTestId("annex-papers").textContent).toMatch(/Fără formalități.*149/);
  });

  it("warns before replacing an existing design", () => {
    useDesignStore.getState().setModulesFromGrid([{ row: 0, col: 0, moduleType: "bedroom" }], 0);
    renderFlow();
    fireEvent.click(screen.getByTestId("annex-type-gazebo"));
    fireEvent.click(screen.getByTestId("annex-height-medium"));
    fireEvent.click(screen.getByTestId("annex-height-next"));
    expect(screen.getByTestId("annex-replace-warn").textContent).toContain("1 module");
  });
});
