import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { act, cleanup, render, screen, fireEvent } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import en from "@/i18n/messages/en.json";
import nl from "@/i18n/messages/nl.json";
import { planBlockFromRender, planBlockFromSaveError, PLAN_BLOCK_MESSAGE_KEY } from "./errors";
import { usePlanBlockStore } from "./blockStore";
import { PlanBlockedNotice } from "./components/PlanBlockedNotice";

describe("plan-limit error mapping (5.15)", () => {
  it("maps the migration 017 hints", () => {
    expect(planBlockFromSaveError({ hint: "project_locked" })).toBe("saveBlocked");
    expect(planBlockFromSaveError({ hint: "project_limit" })).toBe("createBlocked");
    expect(planBlockFromSaveError({ message: "project_limit: 2 active projects, plan allows 1" })).toBe("createBlocked");
    expect(planBlockFromSaveError({ message: "project_locked: this project is read-only on the current plan" })).toBe("saveBlocked");
  });

  it("ignores every other save error", () => {
    expect(planBlockFromSaveError(null)).toBeNull();
    expect(planBlockFromSaveError({ message: "JWT expired", hint: null })).toBeNull();
  });

  it("maps the ai-render 423 only", () => {
    expect(planBlockFromRender(423, "project_locked")).toBe("renderBlocked");
    expect(planBlockFromRender(423)).toBe("renderBlocked");
    expect(planBlockFromRender(429, "QUOTA_EXCEEDED")).toBeNull();
    expect(planBlockFromRender(503)).toBeNull();
  });

  it("has every message in RO, EN and NL", () => {
    for (const messages of [ro, en, nl]) {
      for (const key of Object.values(PLAN_BLOCK_MESSAGE_KEY)) {
        const [group, name] = key.split(".");
        const plan = messages.plan as unknown as Record<string, Record<string, string>>;
        expect(plan[group]?.[name]).toBeTruthy();
      }
    }
  });
});

describe("PlanBlockedNotice", () => {
  beforeEach(() => usePlanBlockStore.getState().clear());
  afterEach(cleanup);

  const mount = () =>
    render(
      <NextIntlClientProvider locale="ro" messages={ro}>
        <PlanBlockedNotice />
      </NextIntlClientProvider>,
    );

  it("is empty while nothing was refused", () => {
    expect(mount().container.innerHTML).toBe("");
  });

  it("shows the approved text with both links, and closes", () => {
    mount();
    act(() => usePlanBlockStore.getState().report("createBlocked"));
    expect(screen.getByText(ro.plan.limit.createBlocked)).toBeTruthy();
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(["/dashboard/active-projects", "/pricing"]);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
