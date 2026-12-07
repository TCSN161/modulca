import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import type { PlanProjectsResponse } from "../api";
import { PlanBanners } from "./PlanBanners";

const NOW = new Date("2026-12-04T10:00:00Z");
const plan = (over: Partial<PlanProjectsResponse> = {}): PlanProjectsResponse => ({
  enforced: true, schemaReady: true, effectiveTier: "free", maxProjects: 2, explorerMaxProjects: 2,
  activeCount: 2, lockedCount: 0, canCreate: false,
  swap: { cooldownDays: 30, lastSwapAt: null, nextSwapAt: null, available: true },
  paymentGraceUntil: null, projects: [], ...over,
});
const mount = (p: PlanProjectsResponse | null, onPay?: () => void) =>
  render(
    <NextIntlClientProvider locale="ro" messages={ro}>
      <PlanBanners plan={p} now={NOW} onManagePayment={onPay} />
    </NextIntlClientProvider>,
  );

describe("Plan banners (5.14)", () => {
  it("nothing without a plan or without locks / grace", () => {
    const { container } = mount(null);
    expect(container.textContent).toBe("");
    const r2 = mount(plan());
    expect(r2.container.textContent).toBe("");
  });

  it("locked banner with plural + plan ended on Explorer", () => {
    mount(plan({ lockedCount: 3 }));
    const b = screen.getByTestId("plan-banner-locked");
    expect(b.textContent).toContain("3 proiecte blocate");
    expect(b.textContent).toContain("Planul tău s-a încheiat");
    expect(b.textContent).toContain("Alege proiectele active");
  });

  it("grace banner while it runs, with a payment button", () => {
    mount(plan({ effectiveTier: "premium", paymentGraceUntil: "2026-12-10T10:00:00Z" }), () => {});
    expect(screen.getByTestId("plan-banner-grace").textContent).toContain("10 decembrie 2026");
    expect(screen.getByText("Actualizează plata")).toBeTruthy();
  });

  it("no grace banner once the date passed", () => {
    const { container } = mount(plan({ paymentGraceUntil: "2026-12-01T00:00:00Z" }));
    expect(container.textContent).toBe("");
  });
});
