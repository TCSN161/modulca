import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import en from "@/i18n/messages/en.json";
import { useAuthStore } from "@/features/auth/store";
import { ChooseActiveProjects } from "./ChooseActiveProjects";
import { PLAN_MOCK_STORAGE_KEY } from "../client";

const item = (id: string, updatedAt: string, locked: boolean) => ({
  id, name: `Project ${id}`, thumbnail: null, createdAt: null, updatedAt,
  locked, lockedAt: locked ? "2026-12-01T00:00:00Z" : null, chosen: false, lockedOnExplorer: locked,
});
const mock = (over: Record<string, unknown> = {}) => ({
  enforced: true, schemaReady: true, effectiveTier: "free", maxProjects: 2, explorerMaxProjects: 2,
  activeCount: 2, lockedCount: 1, canCreate: false,
  swap: { cooldownDays: 30, lastSwapAt: null, nextSwapAt: null, available: true },
  paymentGraceUntil: null,
  projects: [item("a", "2026-11-03", false), item("b", "2026-11-02", false), item("c", "2026-11-01", true)],
  ...over,
});

async function mount() {
  await act(async () => {
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <ChooseActiveProjects />
      </NextIntlClientProvider>,
    );
  });
  await act(async () => {});
}

describe("Choose active projects (5.14)", () => {
  beforeEach(() => {
    localStorage.removeItem(PLAN_MOCK_STORAGE_KEY);
    useAuthStore.setState({ isAuthenticated: true, sessionChecked: true, userTier: "free", userId: "u1" });
  });

  it("defaults to the active set and caps at the plan limit", async () => {
    localStorage.setItem(PLAN_MOCK_STORAGE_KEY, JSON.stringify(mock()));
    await mount();
    expect(screen.getByTestId("choose-counter").textContent).toBe("2 of 2 chosen");
    fireEvent.click(screen.getByLabelText(/Project c/));
    expect(screen.getByRole("alert").textContent).toContain("at most 2");
    expect(screen.getByTestId("choose-counter").textContent).toBe("2 of 2 chosen");
  });

  it("swaps and then shows the cooldown date", async () => {
    localStorage.setItem(PLAN_MOCK_STORAGE_KEY, JSON.stringify(mock()));
    await mount();
    fireEvent.click(screen.getByLabelText(/Project b/));
    fireEvent.click(screen.getByLabelText(/Project c/));
    await act(async () => {
      fireEvent.click(screen.getByText("Save choice"));
    });
    expect(screen.getByRole("status").textContent).toContain("saved");
    expect(document.body.textContent).toMatch(/change your choice again on/);
    const saved = JSON.parse(localStorage.getItem(PLAN_MOCK_STORAGE_KEY) as string);
    expect(saved.projects.find((p: { id: string }) => p.id === "b").locked).toBe(true);
    expect(saved.projects.find((p: { id: string }) => p.id === "c").locked).toBe(false);
  });

  it("shows nothing to choose while enforcement is off", async () => {
    localStorage.setItem(PLAN_MOCK_STORAGE_KEY, JSON.stringify(mock({ enforced: false })));
    await mount();
    expect(screen.getByTestId("choose-nothing")).toBeTruthy();
  });
});
