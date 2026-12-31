import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import en from "@/i18n/messages/en.json";

type Listener = (event: string, session: unknown) => void;
const auth = vi.hoisted(() => ({
  event: "INITIAL_SESSION",
  session: { access_token: "tok" } as unknown,
  resetPasswordForEmail: vi.fn(async (_email: string, _options: { redirectTo: string }) => ({ error: null })),
}));
const goToPage = vi.hoisted(() => vi.fn());

vi.mock("@/shared/lib/supabase", () => ({
  isDemoMode: false,
  getSupabase: () => ({
    auth: {
      resetPasswordForEmail: auth.resetPasswordForEmail,
      // Supabase answers a new listener a moment later
      onAuthStateChange: (listener: Listener) => {
        queueMicrotask(() => listener(auth.event, auth.session));
        return { data: { subscription: { unsubscribe() {} } } };
      },
    },
  }),
}));
vi.mock("./authCallback", async (original) => ({ ...(await original<typeof import("./authCallback")>()), goToPage }));

import CallbackPage from "@/app/(auth)/auth/callback/page";
import ResetPage from "@/app/(auth)/reset-password/page";

beforeEach(() => {
  goToPage.mockClear();
  auth.event = "INITIAL_SESSION";
  auth.session = { access_token: "tok" };
});

describe("/auth/callback", () => {
  it.each(["INITIAL_SESSION", "SIGNED_IN", "PASSWORD_RECOVERY"])(
    "a reset link opens the new password page on %s, with the hash already emptied",
    async (event) => {
      auth.event = event;
      window.history.replaceState(null, "", "/auth/callback?flow=recovery");
      render(<NextIntlClientProvider locale="en" messages={en}><CallbackPage /></NextIntlClientProvider>);
      await waitFor(() => expect(goToPage).toHaveBeenCalled());
      expect(goToPage.mock.calls).toEqual([["/update-password"]]);
    },
  );

  it("links sent before this change still work through the hash", async () => {
    window.history.replaceState(null, "", "/auth/callback#access_token=x&type=recovery");
    render(<NextIntlClientProvider locale="en" messages={en}><CallbackPage /></NextIntlClientProvider>);
    await waitFor(() => expect(goToPage.mock.calls).toEqual([["/update-password"]]));
  });

  it("an ordinary sign-in still opens the dashboard", async () => {
    window.history.replaceState(null, "", "/auth/callback");
    render(<NextIntlClientProvider locale="en" messages={en}><CallbackPage /></NextIntlClientProvider>);
    await waitFor(() => expect(goToPage.mock.calls).toEqual([["/dashboard"]]));
  });

  it("an expired reset link never offers a new password on the session already open", async () => {
    window.history.replaceState(null, "", "/auth/callback?flow=recovery#error=access_denied&error_code=otp_expired");
    render(<NextIntlClientProvider locale="en" messages={en}><CallbackPage /></NextIntlClientProvider>);
    expect(await screen.findByText(/link has expired/)).toBeInTheDocument();
    expect(goToPage).not.toHaveBeenCalled();
  });
});

it("the reset e-mail asks Supabase to come back marked as recovery", async () => {
  render(<NextIntlClientProvider locale="en" messages={en}><ResetPage /></NextIntlClientProvider>);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "me@example.com" } });
  fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));
  await waitFor(() => expect(auth.resetPasswordForEmail).toHaveBeenCalled());
  expect(auth.resetPasswordForEmail.mock.calls[0][1]).toEqual({
    redirectTo: `${window.location.origin}/auth/callback?flow=recovery`,
  });
});
