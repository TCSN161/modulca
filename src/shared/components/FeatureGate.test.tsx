import { describe, it, expect, beforeEach, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import en from "@/i18n/messages/en.json";
import nl from "@/i18n/messages/nl.json";
import { useAuthStore } from "@/features/auth/store";
import { useDesignStore } from "@/features/design/store";
import FeatureGate from "./FeatureGate";

const nav = vi.hoisted(() => ({ path: "/" }));
vi.mock("next/navigation", async (orig) => ({ ...(await orig<object>()), usePathname: () => nav.path }));

const mount = (locale: string, messages: Record<string, unknown>) =>
  render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <FeatureGate requires="structureView">
        <p>structure</p>
      </FeatureGate>
    </NextIntlClientProvider>,
  );

describe("FeatureGate upgrade prompt (1.10 QA)", () => {
  beforeEach(() => {
    useAuthStore.setState({ userTier: "free", betaInvitedAt: null, bonusPremiumUntil: null, sessionChecked: true });
  });

  it("Explorer sees the Premium prompt with a link to the pricing page, in RO/EN/NL", () => {
    for (const [locale, messages, label] of [
      ["ro", ro, "Vezi planurile"],
      ["en", en, "See plans"],
      ["nl", nl, "Bekijk abonnementen"],
    ] as const) {
      const { unmount } = mount(locale, messages);
      expect(screen.queryByText("structure")).toBeNull();
      const link = screen.getByTestId("feature-gate-upgrade");
      expect(link.getAttribute("href")).toBe("/pricing");
      expect(link.textContent).toContain(label);
      unmount();
    }
  });

  it("a visitor is asked for a free account, not for a plan", () => {
    useAuthStore.setState({ userTier: "guest_free" });
    for (const [locale, messages] of [["ro", ro], ["en", en], ["nl", nl]] as const) {
      const { unmount } = render(
        <NextIntlClientProvider locale={locale} messages={messages}>
          <FeatureGate requires="furnitureOverrides"><p>furniture</p></FeatureGate>
        </NextIntlClientProvider>,
      );
      const link = screen.getByTestId("feature-gate-upgrade");
      expect(link.getAttribute("href")).toMatch(/^\/register/);
      expect(link.textContent).toContain(messages.featureGate.createAccount);
      expect(screen.queryByText(/Explorer/)).toBeNull();
      unmount();
    }
  });

  it("in an annex project the lock leads to the annex file, with the plans as a second choice", () => {
    nav.path = "/project/p1/technical";
    useDesignStore.getState().setModulesFromGrid([{ row: 0, col: 0, moduleType: "gazebo" }], 0);
    const { unmount } = mount("ro", ro);
    expect(screen.getByTestId("feature-gate-upgrade").getAttribute("href")).toBe("/project/p1/package");
    expect(screen.getByTestId("feature-gate-plans").getAttribute("href")).toBe("/pricing");
    expect(screen.queryByText(/lună/)).toBeNull();
    unmount();
    // a house keeps the plan
    useDesignStore.getState().setModulesFromGrid([{ row: 0, col: 0, moduleType: "bedroom" }], 0);
    mount("ro", ro);
    expect(screen.getByTestId("feature-gate-upgrade").getAttribute("href")).toBe("/pricing");
    nav.path = "/";
  });

  it("Premium sees the feature, no prompt", () => {
    useAuthStore.setState({ userTier: "premium" });
    mount("en", en);
    expect(screen.getByText("structure")).toBeTruthy();
    expect(screen.queryByTestId("feature-gate-upgrade")).toBeNull();
  });

  it("opens by itself when the plan arrives after the first render (1.08)", () => {
    mount("en", en);
    expect(screen.getByTestId("feature-gate-upgrade")).toBeTruthy();
    act(() => useAuthStore.setState({ betaInvitedAt: new Date().toISOString() }));
    expect(screen.getByText("structure")).toBeTruthy();
    expect(screen.queryByTestId("feature-gate-upgrade")).toBeNull();
  });

  it("shows no upgrade prompt while the plan is not known yet (1.08)", () => {
    useAuthStore.setState({ sessionChecked: false });
    mount("en", en);
    expect(screen.queryByTestId("feature-gate-upgrade")).toBeNull();
    expect(screen.getByTestId("feature-gate-loading")).toBeTruthy();
  });

  it("hydrates without a mismatch when the plan is known before hydration (1.08)", async () => {
    const tree = (
      <NextIntlClientProvider locale="en" messages={en}>
        <FeatureGate requires="structureView">
          <p>structure</p>
        </FeatureGate>
      </NextIntlClientProvider>
    );
    const box = document.createElement("div");
    box.innerHTML = renderToString(tree); // the server always draws the initial (guest) state
    useAuthStore.setState({ userTier: "premium" });
    const errors: unknown[] = [];
    const root = await act(async () => hydrateRoot(box, tree, { onRecoverableError: (e) => errors.push(e) }));
    expect(errors).toEqual([]);
    expect(box.textContent).toContain("structure");
    act(() => root.unmount());
  });
});
