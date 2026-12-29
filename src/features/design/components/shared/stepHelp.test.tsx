import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";

vi.mock("next/navigation", () => ({
  usePathname: () => "/project/demo/render", useParams: () => ({ id: "demo" }), useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

import StepNav from "./StepNav";
import MobileStepFooter from "./MobileStepFooter";

const show = (ui: React.ReactElement) =>
  render(<NextIntlClientProvider locale="ro" messages={ro as never} onError={() => {}}>{ui}</NextIntlClientProvider>);

describe("Feedback and AI buttons have their own place (5.50)", () => {
  it("the step bar holds both, not floating, and marks the active step", () => {
    const { container } = show(<StepNav activeStep={7} />);
    const help = container.querySelector("[data-step-help]")!;
    expect(help.querySelectorAll("button")).toHaveLength(2);
    expect(help.querySelector(".fixed")).toBeNull();
    expect(container.querySelector("[aria-current=step]")?.getAttribute("href")).toContain("/render");
  });

  it("shows the current step large, its neighbours, and opens the list of all steps", () => {
    show(<StepNav activeStep={7} heading />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Randare");
    expect(screen.getByLabelText("Pasul anterior: Vizualizare").getAttribute("href")).toContain("/visualize");
    expect(screen.getByLabelText("Pasul următor: Tehnic").getAttribute("href")).toContain("/technical");
    const list = screen.getByTestId("step-list");
    expect(list.hidden).toBe(true);
    fireEvent.click(screen.getByTestId("step-current"));
    expect(list.hidden).toBe(false);
    expect(list.querySelectorAll("a")).toHaveLength(14);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(list.hidden).toBe(true);
  });

  it("the phone bar holds the feedback button and opens the form", () => {
    const { container } = show(<MobileStepFooter activeStep={7} />);
    expect(container.querySelector("[data-step-help-phone]")).not.toBeNull();
    fireEvent.click(screen.getByTestId("feedback-button"));
    expect(screen.getByTestId("feedback-panel")).toBeTruthy();
  });
});
