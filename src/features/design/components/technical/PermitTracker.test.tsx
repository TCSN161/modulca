import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import PermitTracker from "./PermitTracker";
import { ACTIVE_PROJECT_KEY } from "../../projectSnapshot";
import { LEGACY_STORAGE_KEY } from "../../permits/storage";

const params: { id?: string } = { id: "demo" };
vi.mock("next/navigation", () => ({ useParams: () => params }));

function renderTracker() {
  return render(
    <NextIntlClientProvider locale="ro" messages={ro}>
      <PermitTracker open onClose={() => {}} />
    </NextIntlClientProvider>,
  );
}

describe("PermitTracker (PT-1)", () => {
  beforeEach(() => {
    localStorage.clear();
    params.id = "demo";
  });

  it("moves the legacy tracker into the active project and shows the city as unverified", () => {
    localStorage.setItem(ACTIVE_PROJECT_KEY, JSON.stringify({ id: "proj-1", name: "Casa" }));
    localStorage.setItem(
      LEGACY_STORAGE_KEY,
      JSON.stringify({ steps: { cu: { completed: true, docName: null, notes: "", completedDate: "2026-11-01" } }, selectedCity: "Cluj-Napoca" }),
    );
    renderTracker();
    expect(localStorage.getItem(LEGACY_STORAGE_KEY)).toBeNull();
    expect(localStorage.getItem("modulca-permit-tracker-proj-1")).toContain("Cluj-Napoca");
    const card = screen.getByTestId("permit-contact-unverified");
    expect(card.textContent).toContain("nu sunt încă verificate");
    // the wrong domains are not shown
    expect(document.body.textContent).not.toContain("pfrclujnapoca");
    expect(screen.queryByText(/proiectul nu este încă salvat/i)).toBeNull();
  });

  it("without a saved project writes the draft tracker and says so", () => {
    renderTracker();
    expect(screen.getByText(/Proiectul nu este încă salvat/)).toBeTruthy();
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "Sibiu" } });
    expect(localStorage.getItem("modulca-permit-tracker-draft")).toContain("Sibiu");
  });

  it("uses the URL project id when no active project is stored", () => {
    params.id = "url-proj";
    renderTracker();
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "Iași" } });
    expect(localStorage.getItem("modulca-permit-tracker-url-proj")).toContain("Iași");
  });
});

describe("PermitTracker route card (PT-3)", () => {
  beforeEach(() => {
    localStorage.clear();
    params.id = "p-route";
  });

  const pick = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });

  it("starts as 'not enough answers', becomes notification, then AC over 150 m², and is saved", () => {
    renderTracker();
    expect(screen.getByTestId("permit-route").textContent).toBe("Încă nu sunt destule răspunsuri");
    fireEvent.click(screen.getByText("Răspundeți la întrebări"));
    pick("Unde este terenul?", "rural-intravilan");
    pick("Regim de înălțime", "P");
    pick("Subsol?", "no");
    pick("Suprafață desfășurată (mp)", "150");
    pick("Zonă protejată sau zonă de protecție a unui monument?", "no");
    expect(screen.getByTestId("permit-route").textContent).toBe("Notificare (procedură simplificată)");
    expect(screen.getByTestId("permit-route-card").textContent).toContain("decide certificatul de urbanism");

    pick("Suprafață desfășurată (mp)", "151");
    expect(screen.getByTestId("permit-route").textContent).toBe("Autorizație de construire (AC)");
    expect(screen.getByTestId("permit-route-card").textContent).toContain("depășește 150 mp");
    const saved = JSON.parse(localStorage.getItem("modulca-permit-tracker-p-route") ?? "{}");
    expect(saved.routeInputs).toMatchObject({ setting: "rural-intravilan", levels: "P", grossAreaM2: 151 });
  });

  it("restores saved answers on open", () => {
    localStorage.setItem(
      "modulca-permit-tracker-p-route",
      JSON.stringify({ steps: {}, selectedCity: "", routeInputs: { kind: "house", setting: "urban" } }),
    );
    renderTracker();
    expect(screen.getByTestId("permit-route").textContent).toBe("Autorizație de construire (AC)");
  });
});
