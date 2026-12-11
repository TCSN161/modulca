/** 5.35 — package page: P3 on sale (server quote level P3) vs flag off ("În curând" as before). */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import type { ModuleConfig } from "@/features/design/store";
import { normalizeDossier } from "../dossier/types";
import { SAMPLE_MODULES } from "../sample";
import type { QuoteResponse } from "../sales/client";

const MEDIUM = [{ ...SAMPLE_MODULES[0], heightVariant: "medium" }] as ModuleConfig[];
const DOSSIER = normalizeDossier({
  fullName: "Ana Exemplu", siteAddress: "Str. Livezii nr. 12", locality: "com. Exemplu", county: "Ilfov",
  cadastralNo: "654321", rural: "yes", outsideProtected: "yes", otherAnnexesM2: 0,
  p3: { intravilan: "yes", metropolitan: "no" },
});

const quote = vi.fn<() => Promise<QuoteResponse>>();

vi.mock("next-intl", () => ({ useLocale: () => "ro" }));
vi.mock("@/features/design/store", () => ({ useDesignStore: (sel: (s: unknown) => unknown) => sel({ modules: MEDIUM }) }));
vi.mock("@/features/design/hooks/useLandDesignSync", () => ({ useLandDesignSync: () => {} }));
vi.mock("@/features/design/components/shared/DesignHeader", () => ({ default: () => null }));
vi.mock("@/shared/hooks/useProjectId", () => ({ useProjectId: () => "p1" }));
vi.mock("../dossier/DossierForm", () => ({ default: () => <div data-testid="dossier" /> }));
vi.mock("../dossier/storage", () => ({ loadDossier: async () => ({ dossier: DOSSIER }) }));
vi.mock("../sales/client", () => ({
  fetchQuote: () => quote(),
  confirmPayment: vi.fn(),
  downloadPackagePdf: vi.fn(),
  rememberedSession: () => null,
  rememberSession: vi.fn(),
  startCheckout: vi.fn(),
}));

import P2PackagePage from "./P2PackagePage";

describe("P2PackagePage — P3", () => {
  beforeEach(() => quote.mockReset());

  it("P3 on sale: P3 title, signature note, price with the P2 credit, pay enabled", async () => {
    quote.mockResolvedValue({
      enabled: true,
      mode: "demo",
      quote: { level: "P3", group: "B", currency: "eur", fullCents: 39800, launch: true, launchLeft: 20, premiumDiscount: false, creditCents: 13900, amountCents: 13900 },
      eligibility: { ok: true, reasons: [] },
      paid: false,
      ordersReady: true,
    });
    render(<P2PackagePage />);
    await waitFor(() => expect(screen.getByTestId("p3-sign-note")).toBeTruthy());
    expect(screen.getByTestId("package-title").getAttribute("data-level")).toBe("P3");
    expect(screen.getByTestId("p3-sign-note").textContent).toMatch(/se semnează de arhitect înainte de depunere/);
    expect(screen.getByTestId("p3-credit").textContent).toMatch(/Credit pachet P2 plătit/);
    expect(screen.queryByTestId("package-soon")).toBeNull();
    await waitFor(() => expect((screen.getByTestId("p2-pay") as HTMLButtonElement).disabled).toBe(false));
  });

  it("flag off (server sells P2 only): a P3 project still shows \"În curând\", no checkout", async () => {
    quote.mockResolvedValue({
      enabled: true,
      mode: "demo",
      quote: { level: "P2", group: "B", currency: "eur", fullCents: 19900, launch: true, launchLeft: 20, premiumDiscount: false, amountCents: 13900 },
      eligibility: { ok: false, reasons: ["not-low"] },
      paid: false,
      ordersReady: true,
    });
    render(<P2PackagePage />);
    await waitFor(() => expect(screen.getByTestId("package-soon")).toBeTruthy());
    expect(screen.getByTestId("package-title").getAttribute("data-level")).toBe("P3");
    expect(screen.queryByTestId("p3-sign-note")).toBeNull();
    expect(screen.queryByTestId("p2-buy")).toBeNull();
  });
});
