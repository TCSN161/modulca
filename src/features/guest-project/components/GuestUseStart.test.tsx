import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";

const h = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: h.replace }) }));

import GuestUseStart from "./GuestUseStart";
import { USE_CASES } from "@/features/showcase/uses";
import { useDesignStore } from "@/features/design/store";
import { useLandStore } from "@/features/land/store";

const open = (slug: string) => render(<NextIntlClientProvider locale="ro" messages={ro}><GuestUseStart slug={slug} /></NextIntlClientProvider>);

describe("a public model without an account", () => {
  beforeEach(() => {
    localStorage.clear();
    h.replace.mockReset();
    useLandStore.setState(useLandStore.getInitialState(), true);
    useDesignStore.setState(useDesignStore.getInitialState(), true);
  });

  it("every model opens at once with its modules and height", () => {
    for (const u of USE_CASES) {
      useLandStore.setState(useLandStore.getInitialState(), true);
      useDesignStore.setState(useDesignStore.getInitialState(), true);
      h.replace.mockReset();
      const view = open(u.slug);
      const mods = useDesignStore.getState().modules;
      expect(mods.map((m) => m.moduleType).sort(), u.slug).toEqual(u.modules.map((m) => m.type).sort());
      if (u.height) expect(new Set(mods.map((m) => m.heightVariant)), u.slug).toEqual(new Set([u.height]));
      expect(useLandStore.getState().gridCells).toHaveLength(u.modules.length);
      expect(h.replace).toHaveBeenCalledWith("/project/guest/design");
      view.unmount();
    }
  });

  it("asks before replacing a project already started in this browser", () => {
    useDesignStore.getState().setModulesFromGrid([{ row: 0, col: 0, moduleType: "gazebo" }], 0);
    open("sauna");
    expect(h.replace).not.toHaveBeenCalled();
    expect(useDesignStore.getState().modules).toHaveLength(1);
    fireEvent.click(screen.getByText("Înlocuiește-l cu acest model"));
    expect(useDesignStore.getState().modules).toHaveLength(2);
    expect(h.replace).toHaveBeenCalledWith("/project/guest/design");
  });
});
