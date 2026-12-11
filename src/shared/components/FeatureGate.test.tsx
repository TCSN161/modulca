import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import en from "@/i18n/messages/en.json";
import nl from "@/i18n/messages/nl.json";
import { useAuthStore } from "@/features/auth/store";
import FeatureGate from "./FeatureGate";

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
    useAuthStore.setState({ userTier: "free", betaInvitedAt: null, bonusPremiumUntil: null });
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

  it("Premium sees the feature, no prompt", () => {
    useAuthStore.setState({ userTier: "premium" });
    mount("en", en);
    expect(screen.getByText("structure")).toBeTruthy();
    expect(screen.queryByTestId("feature-gate-upgrade")).toBeNull();
  });
});
