/** 31 Dec 2026: a vote carries the session, and a visitor comes back to the picture after signing up. */
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import ro from "@/i18n/messages/ro.json";
import RatingWidget from "./RatingWidget";

const push = vi.hoisted(() => vi.fn());
const auth = vi.hoisted(() => ({ userId: null as string | null, isAuthenticated: false }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/features/auth/store", () => ({ useAuthStore: () => auth }));
vi.mock("@/shared/lib/authHeaders", () => ({ authHeaders: async () => ({ Authorization: "Bearer test-session" }) }));

const show = () => render(<NextIntlClientProvider locale="ro" messages={ro as never}><RatingWidget slug="abc" initialAvg={0} initialCount={0} /></NextIntlClientProvider>);
beforeEach(() => push.mockClear());
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("sends a visitor to sign up, with the way back", () => {
  Object.assign(auth, { userId: null, isAuthenticated: false });
  show();
  expect(screen.getByText("Încă fără voturi")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /5$/ }));
  expect(push).toHaveBeenCalledWith("/register?returnTo=%2Fg%2Fabc");
});

it("sends the session with the vote and thanks in the visitor's language", async () => {
  Object.assign(auth, { userId: "u1", isAuthenticated: true });
  const fetchMock = vi.fn(async (...args: [string, RequestInit]) => args && new Response(JSON.stringify({ ratingAvg: 4, ratingCount: 1, isOwner: false })));
  vi.stubGlobal("fetch", fetchMock);
  show();
  fireEvent.click(screen.getByRole("button", { name: /4$/ }));
  await waitFor(() => expect(screen.getByText("Mulțumim pentru vot!")).toBeTruthy());
  const init = fetchMock.mock.calls[0][1];
  expect((init.headers as Record<string, string>).Authorization).toBe("Bearer test-session");
  expect(JSON.parse(init.body as string)).toEqual({ slug: "abc", stars: 4 });
});
