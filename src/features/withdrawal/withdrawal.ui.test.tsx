import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LOCALES, type Locale } from "@/i18n/config";
import { useAuthStore } from "@/features/auth/store";
import WithdrawalForm from "./components/WithdrawalForm";
import WithdrawalLink from "./components/WithdrawalLink";
import { WITHDRAWAL_UI as T } from "./i18n";

const h = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock("./client", () => ({ sendWithdrawal: h.send }));

const show = (lang: Locale, ui = <WithdrawalForm />) =>
  render(<NextIntlClientProvider locale={lang} messages={{}} timeZone="Europe/Bucharest">{ui}</NextIntlClientProvider>);
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const fill = (l: Locale) => {
  type(T.name[l], "Ana Test");
  type(T.contract[l], "subscription");
  type(T.email[l], "ana@example.com");
};

beforeEach(() => {
  h.send.mockReset();
  useAuthStore.setState({ userName: null, userEmail: null });
});
afterEach(cleanup);

describe("withdrawal form", () => {
  it.each(LOCALES)("%s: sends the statement and shows the receipt", async (l) => {
    h.send.mockResolvedValue({ status: "ok", reference: "RET-1", receivedAt: "2027-01-15T10:00:00.000Z", acknowledged: true });
    show(l);
    fill(l);
    fireEvent.click(screen.getByRole("button", { name: T.confirm[l] }));
    const done = await screen.findByTestId("withdrawal-sent");
    expect(h.send).toHaveBeenCalledWith({ locale: l, name: "Ana Test", email: "ana@example.com", contract: "subscription", details: "", website: "" });
    for (const part of [T.sentTitle[l], "RET-1", "12:00:00", "ana@example.com"]) expect(done.textContent).toContain(part);
  });

  it("says plainly when the acknowledgement did not leave", async () => {
    h.send.mockResolvedValue({ status: "ok", reference: "RET-1", receivedAt: "2027-01-15T10:00:00.000Z", acknowledged: false });
    show("ro");
    fill("ro");
    fireEvent.click(screen.getByRole("button", { name: T.confirm.ro }));
    expect((await screen.findByTestId("withdrawal-sent")).textContent).toContain("nu a plecat încă");
  });

  it("a failure keeps the text and shows our email address", async () => {
    h.send.mockResolvedValue({ status: "unavailable" });
    show("ro");
    fill("ro");
    fireEvent.click(screen.getByRole("button", { name: T.confirm.ro }));
    expect((await screen.findByRole("alert")).textContent).toContain("contact@modulca.eu");
    expect(screen.getByLabelText<HTMLInputElement>(T.name.ro).value).toBe("Ana Test");
  });

  it("fills in the account's name and email; details are required only for another contract", () => {
    useAuthStore.setState({ userName: "Ion", userEmail: "ion@example.com" });
    show("ro");
    expect(screen.getByLabelText<HTMLInputElement>(T.name.ro).value).toBe("Ion");
    expect(screen.getByLabelText<HTMLInputElement>(T.email.ro).value).toBe("ion@example.com");
    expect(screen.getByLabelText<HTMLTextAreaElement>(T.details.ro).required).toBe(false);
    type(T.contract.ro, "other");
    expect(screen.getByLabelText<HTMLTextAreaElement>(T.detailsNeeded.ro).required).toBe(true);
  });

  it("the link carries the label of the law and opens the form", () => {
    show("ro", <WithdrawalLink />);
    expect(screen.getByRole("link", { name: "Retrageți-vă din contract aici" }).getAttribute("href")).toBe("/retragere");
  });
});
