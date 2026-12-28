import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

vi.mock("@/i18n/useUiText", () => ({ useUiText: () => (s: string) => s }));
vi.mock("@/features/auth/store", () => ({ useAuthStore: () => ({ isAuthenticated: true }) }));
vi.mock("@/shared/lib/authHeaders", () => ({ authHeaders: async () => ({ Authorization: "Bearer tok" }) }));

import PublishButton from "./PublishButton";

const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => new Response(JSON.stringify({ slug: "s", landingUrl: "/g/s" })));
beforeEach(() => {
  fetchMock.mockClear();
  vi.stubGlobal("fetch", fetchMock);
});

it.each([[false], [true]])("sends the session token and no account id (isAdmin=%s)", async (isAdmin) => {
  render(<PublishButton imageDataUrl="data:image/png;base64,AA" engineId="e" isAdmin={isAdmin} />);
  fireEvent.click(screen.getByRole("button"));
  await screen.findByRole("link");
  const init = fetchMock.mock.calls[0][1];
  expect(init.headers).toMatchObject({ Authorization: "Bearer tok" });
  const body = JSON.parse(init.body as string);
  expect(body.isAdmin).toBe(isAdmin);
  expect(body).not.toHaveProperty("userId");
  expect(body).not.toHaveProperty("userTier");
});
