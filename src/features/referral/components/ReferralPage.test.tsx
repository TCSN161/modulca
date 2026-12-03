import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import { useAuthStore } from "@/features/auth/store";
import { ReferralPage } from "./ReferralPage";
import { REFERRAL_MOCK_STORAGE_KEY, friendRows, whatsappShareUrl } from "../useReferral";

const data = {
  enabled: true, rewardsEnabled: true, code: "ABCD2345", link: "https://example.test/register?ref=ABCD2345", inBeta: true,
  rules: { friendTrialDays: 30, activationWindowDays: 30, activationHoldDays: 7, paidHoldDays: 14, maxMonthsPerYear: 6, maxPending: 10 },
  stats: { pending: 2, activated: 1, paid: 1, rejected: 3, monthsThisYear: 2, monthsCap: 6 },
  bonusPremiumUntil: null,
};

async function mount() {
  await act(async () => {
    render(
      <NextIntlClientProvider locale="ro" messages={ro}>
        <ReferralPage />
      </NextIntlClientProvider>,
    );
  });
  await act(async () => {});
}

describe("Referral page (5.14)", () => {
  beforeEach(() => {
    localStorage.removeItem(REFERRAL_MOCK_STORAGE_KEY);
    useAuthStore.setState({ isAuthenticated: true, sessionChecked: true, userTier: "free", userId: "u1" });
  });

  it("shows link, counts, months vs cap and beta note (RO)", async () => {
    localStorage.setItem(REFERRAL_MOCK_STORAGE_KEY, JSON.stringify(data));
    await mount();
    expect((screen.getByLabelText("Linkul tău personal") as HTMLInputElement).value).toBe(data.link);
    expect(screen.getByTestId("referral-stat-pending").textContent).toBe("2");
    expect(screen.getByTestId("referral-months").textContent).toBe("2 / 6 luni câștigate anul acesta");
    expect(document.body.textContent).toContain("invitație beta");
    expect(document.body.textContent).toContain("30 de zile de Premium");
    expect(screen.getAllByText(/^Prieten \d$/)).toHaveLength(4); // rejected not listed
  });

  it("is hidden when the programme is off", async () => {
    await mount();
    expect(screen.getByTestId("referral-unavailable")).toBeTruthy();
  });

  it("helpers", () => {
    expect(friendRows(data.stats)).toEqual(["paid", "activated", "pending", "pending"]);
    expect(friendRows(null)).toEqual([]);
    expect(whatsappShareUrl("a b")).toBe("https://wa.me/?text=a%20b");
  });
});
