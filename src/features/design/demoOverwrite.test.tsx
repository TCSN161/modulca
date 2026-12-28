/**
 * Opening the demo while signed in must never write over the last opened project.
 * The "active project" ref in localStorage still points at the user's own project there.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import en from "@/i18n/messages/en.json";
import { useAuthStore } from "@/features/auth/store";
import { useDesignStore } from "./store";
import { useLandStore } from "@/features/land/store";
import { switchProjectScope } from "./switchProject";
import { ACTIVE_PROJECT_KEY, forgetLoadedProjects, getSaveTarget, saveActiveProject } from "./projectSnapshot";
import { setProjectScope } from "@/shared/lib/projectScope";
import CloudSaveButton from "./components/shared/CloudSaveButton";

const OWN = "local-own";
type Row = { id: string; name: string; data: { modules?: { moduleType: string }[] } };
const rows = () => JSON.parse(localStorage.getItem("modulca-projects") ?? "[]") as Row[];
const roomsOf = (id: string) => rows().find((r) => r.id === id)?.data.modules?.map((m) => m.moduleType);

function design(type: string) {
  const cells = [{ row: 0, col: 0, moduleType: type }];
  useLandStore.getState().setGridCells(cells);
  useDesignStore.getState().setModulesFromGrid(cells, 0);
}
const button = () => render(<NextIntlClientProvider locale="en" messages={en}><CloudSaveButton /></NextIntlClientProvider>);

beforeEach(async () => {
  vi.useFakeTimers();
  localStorage.clear();
  forgetLoadedProjects();
  localStorage.setItem("modulca-projects", JSON.stringify([{ id: OWN, name: "My annex", data: {} }]));
  localStorage.setItem(ACTIVE_PROJECT_KEY, JSON.stringify({ id: OWN, name: "My annex" }));
  useAuthStore.setState({ isAuthenticated: true, userId: "u1" });
  setProjectScope("reset");
  // the user's own project, saved …
  switchProjectScope(OWN);
  design("bedroom");
  await saveActiveProject("u1", "My annex", OWN);
  // … then the demo is opened
  switchProjectScope("demo");
  design("kitchen");
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("the demo never overwrites the user's own project", () => {
  it("not by the automatic save", async () => {
    button();
    await act(() => vi.advanceTimersByTimeAsync(130_000));
    expect(roomsOf(OWN)).toEqual(["bedroom"]);
    expect(rows()).toHaveLength(1);
  });

  it("not by the Save button: the demo becomes one new project", async () => {
    button();
    await act(async () => { fireEvent.click(screen.getByTitle("Save to cloud")); await vi.advanceTimersByTimeAsync(10); });
    expect(roomsOf(OWN)).toEqual(["bedroom"]);
    expect(rows()).toHaveLength(2);
  });

  it("not by Finalize, and saving the demo again updates its own copy", async () => {
    const first = await saveActiveProject("u1", "Demo house");
    expect(first.ok && first.value.id).not.toBe(OWN);
    design("office");
    await saveActiveProject("u1", "Demo house");
    expect(rows()).toHaveLength(2);
    expect(roomsOf(OWN)).toEqual(["bedroom"]);
    expect(first.ok && roomsOf(first.value.id)).toEqual(["office"]);
  });

  it("not even the copy, once the user has worked on it as their own project", async () => {
    const copy = await saveActiveProject("u1", "Demo house");
    const id = copy.ok ? copy.value.id : "";
    switchProjectScope(id);
    design("office");
    await saveActiveProject("u1", "Demo house", id);
    switchProjectScope("demo");
    expect(getSaveTarget()).toEqual({});
    vi.advanceTimersByTime(1000); // ids of browser projects come from the clock
    await saveActiveProject("u1", "Demo house");
    expect(roomsOf(id)).toEqual(["office"]);
  });
});
