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
    expect((screen.getByTestId("annex-type-garage") as HTMLButtonElement).disabled).toBe(true);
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

  it("sauna: the low module cannot be chosen", () => {
    renderFlow();
    fireEvent.click(screen.getByTestId("annex-type-sauna"));
    expect((screen.getByTestId("annex-height-low") as HTMLButtonElement).disabled).toBe(true);
  });

  it("warns before replacing an existing design", () => {
    useDesignStore.getState().setModulesFromGrid([{ row: 0, col: 0, moduleType: "bedroom" }], 0);
    renderFlow();
    fireEvent.click(screen.getByTestId("annex-type-gazebo"));
    fireEvent.click(screen.getByTestId("annex-height-next"));
    expect(screen.getByTestId("annex-replace-warn").textContent).toContain("1 module");
  });
});
