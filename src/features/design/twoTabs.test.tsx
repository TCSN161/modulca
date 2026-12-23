/**
 * Two tabs of the same user. Each tab has its own module memory (the project it has open,
 * the revision it loaded); localStorage, with the active-project key, is shared by all.
 * The other tab is played here by writing to localStorage the way its saves do.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import en from "@/i18n/messages/en.json";
import { useAuthStore } from "@/features/auth/store";
import { loadProject, type ProjectRecord } from "@/features/auth/projectService";
import { useDesignStore } from "./store";
import { useLandStore } from "@/features/land/store";
import { switchProjectScope } from "./switchProject";
import {
  ACTIVE_PROJECT_KEY,
  applyProjectSnapshot,
  forgetLoadedProjects,
  rememberLoadedProject,
  saveActiveProject,
} from "./projectSnapshot";
import { setProjectScope } from "@/shared/lib/projectScope";
import { useSaveConflictStore } from "./saveConflict";
import CloudSaveButton from "./components/shared/CloudSaveButton";

const A = "local-111";
const B = "local-222";
type Row = Omit<ProjectRecord, "data"> & { data: { modules?: { moduleType: string }[]; finishLevel?: string; _rev?: string } };
const rows = () => JSON.parse(localStorage.getItem("modulca-projects") ?? "[]") as Row[];
const rowOf = (id: string) => rows().find((r) => r.id === id)!;
const roomsOf = (id: string) => rowOf(id).data.modules?.map((m) => m.moduleType);

function seedRow(id: string, name: string, type: string): Row {
  return {
    id, name, thumbnail: null, deleted_at: null, created_at: "", updated_at: "",
    data: { modules: [{ moduleType: type }], finishLevel: "standard" },
  } as Row;
}
/** What another tab's save does to the shared row */
function otherTabSaves(id: string, patch: Partial<Row["data"]>) {
  const all = rows().map((r) => (r.id === id ? { ...r, data: { ...r.data, ...patch, _rev: "other-tab" } } : r));
  localStorage.setItem("modulca-projects", JSON.stringify(all));
}
/** Open a project the way CloudSyncProvider does: its scope, then its row */
async function openProject(id: string) {
  switchProjectScope(id);
  const r = await loadProject("u1", id);
  if (!r.ok) throw new Error("not loaded");
  applyProjectSnapshot(r.value.data as Record<string, unknown>, { projectId: id });
  rememberLoadedProject(r.value);
}
function design(type: string) {
  const cells = [{ row: 0, col: 0, moduleType: type }];
  useLandStore.getState().setGridCells(cells);
  useDesignStore.getState().setModulesFromGrid(cells, 0);
}
const button = () => render(<NextIntlClientProvider locale="en" messages={en}><CloudSaveButton /></NextIntlClientProvider>);

beforeEach(() => {
  localStorage.clear();
  forgetLoadedProjects();
  setProjectScope("reset");
  localStorage.setItem("modulca-projects", JSON.stringify([seedRow(A, "Anexa Mama", "bedroom"), seedRow(B, "Birou Gradina", "office")]));
  useAuthStore.setState({ isAuthenticated: true, userId: "u1" });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("a tab saves only its own project", () => {
  beforeEach(async () => {
    await openProject(A);
    // the other tab opened B: the shared key now points there
    localStorage.setItem(ACTIVE_PROJECT_KEY, JSON.stringify({ id: B, name: "Birou Gradina" }));
    design("kitchen");
  });

  it("a save without an id (Finalize) updates this tab's project, not the last one opened", async () => {
    const r = await saveActiveProject("u1", undefined);
    expect(r.ok && r.value.id).toBe(A);
    expect(roomsOf(A)).toEqual(["kitchen"]);
    expect(roomsOf(B)).toEqual(["office"]);
  });

  it("the auto-save keeps this project's name, not the other tab's", async () => {
    await saveActiveProject("u1", undefined, A);
    expect(rowOf(A).name).toBe("Anexa Mama");
    expect(rowOf(B).name).toBe("Birou Gradina");
  });

  it("the header Save button too", async () => {
    vi.useFakeTimers();
    button();
    expect(screen.getByTitle("Click to rename project")).toHaveTextContent("Anexa Mama");
    await act(async () => { fireEvent.click(screen.getByTitle("Save to cloud")); await vi.advanceTimersByTimeAsync(10); });
    expect(roomsOf(A)).toEqual(["kitchen"]);
    expect(roomsOf(B)).toEqual(["office"]);
    expect(rows().map((r) => r.name)).toEqual(["Anexa Mama", "Birou Gradina"]);
  });
});

describe("the same project in two tabs", () => {
  beforeEach(async () => {
    await openProject(B);
  });

  it("a stale tab does not write over the newer save of the other tab", async () => {
    otherTabSaves(B, { finishLevel: "premium" });
    useDesignStore.setState({ styleDirection: "scandinavian" } as never);
    const r = await saveActiveProject("u1", undefined, B);
    expect(!r.ok && r.error.code).toBe("CONFLICT");
    expect(rowOf(B).data.finishLevel).toBe("premium");
    expect(rowOf(B).data._rev).toBe("other-tab");
    expect(useSaveConflictStore.getState().projectIds).toEqual([B]);
  });

  it("after a conflict the tab saves that project no more, until it is reloaded", async () => {
    otherTabSaves(B, { finishLevel: "premium" });
    design("kitchen");
    await saveActiveProject("u1", undefined, B);
    // even if the row came back to the version this tab knew, nothing more is written
    const before = JSON.stringify(rowOf(B));
    design("bedroom");
    const again = await saveActiveProject("u1", undefined, B);
    expect(again.ok).toBe(false);
    expect(JSON.stringify(rowOf(B))).toBe(before);
  });

  it("opening it in a second tab is not a conflict: nothing changed, nothing is written", async () => {
    otherTabSaves(B, { finishLevel: "premium" });
    const r = await saveActiveProject("u1", undefined, B); // the auto-save right after the page loaded
    expect(r.ok).toBe(true);
    expect(rowOf(B).data.finishLevel).toBe("premium");
    expect(useSaveConflictStore.getState().projectIds).toEqual([]);
  });

  it("a tab's own saves follow each other, even when two start together", async () => {
    design("kitchen");
    const first = saveActiveProject("u1", undefined, B);
    design("bedroom");
    const second = saveActiveProject("u1", undefined, B);
    const [r1, r2] = await Promise.all([first, second]);
    expect(r1.ok && r2.ok).toBe(true);
    design("living");
    expect((await saveActiveProject("u1", undefined, B)).ok).toBe(true);
    expect(roomsOf(B)).toEqual(["living"]);
    expect(useSaveConflictStore.getState().projectIds).toEqual([]);
  });

  it("a project this tab never loaded is saved as before", async () => {
    forgetLoadedProjects();
    otherTabSaves(B, { finishLevel: "premium" });
    design("kitchen");
    const r = await saveActiveProject("u1", undefined, B);
    expect(r.ok).toBe(true);
    expect(roomsOf(B)).toEqual(["kitchen"]);
  });
});
