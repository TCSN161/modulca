/** 5.35 — package page: P3 on sale (server quote level P3) vs flag off ("În curând" as before). */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
const checkout = vi.fn();

vi.mock("next-intl", () => ({ useLocale: () => "ro", useTranslations: () => Object.assign((k: string) => k, { has: () => false }) }));
vi.mock("@/features/design/store", () => ({ useDesignStore: (sel: (s: unknown) => unknown) => sel({ modules: MEDIUM }) }));
vi.mock("@/features/design/hooks/useLandDesignSync", () => ({ useLandDesignSync: () => {} }));
vi.mock("@/features/design/components/shared/DesignHeader", () => ({ default: () => null }));
vi.mock("@/shared/hooks/useProjectId", () => ({ useProjectId: () => "p1" }));
vi.mock("../dossier/DossierForm", () => ({ default: () => <div data-testid="dossier" /> }));
vi.mock("../dossier/storage", () => ({ loadDossier: async () => ({ dossier: DOSSIER }) }));
vi.mock("@/features/leads/components/QuoteRequest", () => ({ default: () => <div data-testid="quote-form" /> }));
vi.mock("./AnnexFileCard", () => ({ default: () => <div data-testid="annex-file" /> }));
vi.mock("@/features/annex-calculator/useAnnexDossier", () => ({ useAnnexDossier: () => ({ eur: 790, route: "notification", group: "B", from: false }) }));
vi.mock("../sales/client", () => ({
  fetchQuote: () => quote(),
  confirmPayment: vi.fn(),
  downloadPackagePdf: vi.fn(),
  rememberedSession: () => null,
  rememberSession: vi.fn(),
  startCheckout: (b: unknown) => checkout(b),
}));

import P2PackagePage from "./P2PackagePage";

/** Text of an element with normal spaces (Intl uses no-break spaces). */
const text = (id: string) => (screen.getByTestId(id).textContent ?? "").replace(/\u00a0/g, " ");

describe("P2PackagePage — P3", () => {
  beforeEach(() => quote.mockReset());

  it("P3 on sale: P3 title, signature note, price with the P2 credit, pay enabled", async () => {
    quote.mockResolvedValue({
      enabled: true,
      mode: "demo",
      quote: { level: "P3", group: "B", currency: "eur", fullCents: 39000, partCents: 27300, launch: true, launchBuyers: 20, launchLeft: 20, premiumDiscount: false, signaturesCents: 40000, creditCents: 13900, amountCents: 13400 },
      eligibility: { ok: true, reasons: [] },
      paid: false,
      ordersReady: true,
    });
    render(<P2PackagePage />);
    await waitFor(() => expect(screen.getByTestId("p3-sign-note")).toBeTruthy());
    expect(screen.getByTestId("package-title").getAttribute("data-level")).toBe("P3");
    expect(screen.getByTestId("p3-sign-note").textContent).toMatch(/se semnează de arhitect înainte de depunere/);
    expect(screen.getByTestId("p3-credit").textContent).toMatch(/Scădem dosarul fără formalități, deja plătit/);
    expect(text("p2-price")).toBe("134 €");
    expect(text("p3-breakdown")).toContain("Partea ModulCA (se plătește aici)273 €");
    expect(text("price-note")).toBe("Preț de lansare pentru primii 20 de clienți: 273 €. După ei: 390 €. Locuri rămase la prețul de lansare: 20.");
    expect(text("p3-credit")).toContain("−139 €");
    expect(text("p3-signatures")).toBe("Semnături arhitect și inginer, facturate direct de eiaproximativ 400 €");
    expect(text("p3-total")).toBe("Total estimataproximativ 534 €");
    expect(text("p2-pay")).toContain("134 €");
    expect(screen.queryByTestId("package-soon")).toBeNull();
    await waitFor(() => expect((screen.getByTestId("p2-pay") as HTMLButtonElement).disabled).toBe(false));
  });

  it("open bathroom: a warning before the order, pay stays enabled", async () => {
    const side = (moduleType: string, col: number, open: "east" | "west") => ({
      ...MEDIUM[0], moduleType, label: moduleType.toUpperCase(), row: 0, col,
      wallConfigs: { north: "solid", south: "solid", east: "solid", west: "solid", [open]: "shared" },
    }) as ModuleConfig;
    quote.mockResolvedValue({
      enabled: true,
      mode: "cloud",
      modules: [side("bathroom", 0, "east"), side("office", 1, "west")],
      quote: { level: "P3", group: "B", currency: "eur", fullCents: 39000, partCents: 27300, launch: true, launchBuyers: 20, launchLeft: 20, premiumDiscount: false, signaturesCents: 40000, creditCents: 0, amountCents: 27300 },
      eligibility: { ok: true, reasons: [] },
      paid: false,
      ordersReady: true,
    });
    render(<P2PackagePage />);
    expect((await screen.findByTestId("open-rooms")).textContent).toContain("BATHROOM: deschis spre OFFICE (est)");
    expect(screen.queryByTestId("p2-blocked")).toBeNull();
    await waitFor(() => expect((screen.getByTestId("p2-pay") as HTMLButtonElement).disabled).toBe(false));
  });

  it("free upgrade: one click, no billing form, then the P3 download", async () => {
    quote.mockResolvedValue({
      enabled: true,
      mode: "demo",
      invoicing: true,
      quote: { level: "P3", group: "A", currency: "eur", fullCents: 29000, partCents: 20300, launch: true, launchBuyers: 20, launchLeft: 20, premiumDiscount: false, signaturesCents: 40000, creditCents: 20300, amountCents: 0 },
      eligibility: { ok: true, reasons: [] },
      paid: false,
      ordersReady: true,
    });
    checkout.mockResolvedValue({ paid: true });
    render(<P2PackagePage />);
    const btn = await screen.findByTestId("p2-pay");
    await waitFor(() => expect((btn as HTMLButtonElement).disabled).toBe(false));
    expect(btn.textContent).toBe("Treci gratuit la dosarul cu notificare");
    fireEvent.click(btn);
    await waitFor(() => expect(screen.getByTestId("p2-paid")).toBeTruthy());
    expect(checkout).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Descarcă dosarul (PDF)")).toBeTruthy();
  });

  it("sales off: price card with the request and the contents, no dossier form, no checkout", async () => {
    quote.mockResolvedValue({ enabled: false });
    render(<P2PackagePage />);
    await waitFor(() => expect(screen.getByTestId("annex-file")).toBeTruthy());
    expect(screen.getByTestId("package-title").textContent).toBe("Dosarul anexei: cu notificare");
    expect(screen.getByTestId("package-soon-docs").children.length).toBeGreaterThan(5);
    expect(screen.queryByTestId("quote-form")).toBeNull();
    expect(screen.queryByTestId("dossier")).toBeNull();
    expect(screen.queryByTestId("p2-buy")).toBeNull();
  });

  it("flag off (server sells P2 only): a P3 project still shows \"În curând\", no checkout", async () => {
    quote.mockResolvedValue({
      enabled: true,
      mode: "demo",
      quote: { level: "P2", group: "B", currency: "eur", fullCents: 19900, partCents: 13900, launch: true, launchBuyers: 20, launchLeft: 20, premiumDiscount: false, amountCents: 13900 },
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
