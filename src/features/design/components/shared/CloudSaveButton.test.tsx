import { describe, it, expect, beforeEach } from "vitest";
import { render as baseRender, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactElement } from "react";
import en from "@/i18n/messages/en.json";
import CloudSaveButton from "./CloudSaveButton";
import { useAuthStore } from "@/features/auth/store";

const render = (ui: ReactElement) =>
  baseRender(<NextIntlClientProvider locale="en" messages={en}>{ui}</NextIntlClientProvider>);

describe("CloudSaveButton (BUG-ST11)", () => {
  beforeEach(() => localStorage.clear());

  it("shows nothing while the session is loading", () => {
    useAuthStore.setState({ isAuthenticated: false, userId: null, sessionChecked: false });
    const { container } = render(<CloudSaveButton />);
    expect(container.textContent).toBe("");
  });

  it("shows 'Sign in to save' once the session is known to be signed out", () => {
    useAuthStore.setState({ isAuthenticated: false, userId: null, sessionChecked: true });
    render(<CloudSaveButton />);
    expect(screen.getByText("Sign in to save")).toBeTruthy();
  });
});
