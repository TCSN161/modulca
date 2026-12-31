import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import en from "@/i18n/messages/en.json";

const list = vi.fn();
const restore = vi.fn();
vi.mock("@/features/auth/projectService", () => ({
  listDeletedProjects: (...a: unknown[]) => list(...a),
  restoreProject: (...a: unknown[]) => restore(...a),
}));

import { TrashPage } from "./TrashPage";
import { useAuthStore } from "@/features/auth/store";

const row = (id: string, name: string) => ({
  id, name, data: { modules: [{}] }, thumbnail: null, deleted_at: "2026-12-01T10:00:00Z",
  created_at: "2026-11-01T00:00:00Z", updated_at: "2026-11-02T00:00:00Z",
});
const show = (keepDays: number | null = null) =>
  render(<NextIntlClientProvider locale="en" messages={en}><TrashPage keepDays={keepDays} /></NextIntlClientProvider>);

describe("TrashPage", () => {
  beforeEach(() => {
    list.mockReset().mockResolvedValue({ ok: true, value: [row("p1", "Shed"), row("p2", "Sauna")] });
    restore.mockReset().mockResolvedValue({ ok: true, value: true });
    useAuthStore.setState({ isAuthenticated: true, sessionChecked: true, userId: "u1" });
  });

  it("restores one project and takes it off the list", async () => {
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Restore: Shed" }));
    expect(await screen.findByText(/“Shed” is back/)).toBeTruthy();
    expect(restore).toHaveBeenCalledWith("u1", "p1");
    expect(screen.queryByRole("button", { name: "Restore: Shed" })).toBeNull();
    expect(screen.getByRole("button", { name: "Restore: Sauna" })).toBeTruthy();
  });

  it("keeps the project on the list when restoring fails", async () => {
    restore.mockResolvedValue({ ok: false, error: { code: "SUPABASE_ERROR", message: "x" } });
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Restore: Shed" }));
    expect(await screen.findByText(/could not be restored/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Restore: Shed" })).toBeTruthy();
  });

  it("does not call a failed load an empty trash", async () => {
    list.mockResolvedValue({ ok: false, error: { code: "SUPABASE_ERROR", message: "x" } });
    show();
    expect(await screen.findByText(/could not load/)).toBeTruthy();
    expect(screen.queryByText(/no deleted projects/)).toBeNull();
  });

  it("names a term only when the cleaning is on", async () => {
    const { unmount } = show();
    await screen.findByText("Shed");
    expect(document.body.textContent).not.toMatch(/at least until|30 days/);
    unmount();
    show(30);
    await screen.findByText("Shed");
    expect(document.body.textContent).toMatch(/for 30 days/);
    expect(document.body.textContent).toMatch(/at least until/);
  });

  it("asks a visitor without a session to log in", async () => {
    useAuthStore.setState({ isAuthenticated: false, sessionChecked: true, userId: null });
    show();
    expect(await screen.findByText(/Log in to see/)).toBeTruthy();
    expect(list).not.toHaveBeenCalled();
  });
});
