import { describe, it, expect } from "vitest";
import { buildLockedSummary, buildProjectExport, exportFileStem } from "./lockedSummary";
import { defaultActivePick, planUiActive } from "./client";
import type { PlanProjectsResponse } from "./api";

describe("locked project summary (5.14)", () => {
  const data = {
    modules: [{ moduleType: "bedroom" }, { moduleType: "bedroom" }, { moduleType: "kitchen" }],
    finishLevel: "premium",
    savedRenders: [
      { id: "r1", label: "Front", imageUrl: "data:image/jpeg;base64,AAA", createdAt: "2026-11-01T10:00:00Z" },
      { id: "r2", label: "Back", imageUrl: "", storagePath: "u/p/r2.jpg", createdAt: "2026-11-02T10:00:00Z" },
      { bad: true },
    ],
  };

  it("counts modules, area (9 m² each), types and renders", () => {
    const s = buildLockedSummary({ id: "p1", name: "Casa", data, updated_at: "2026-11-05T00:00:00Z" });
    expect(s.modules).toBe(3);
    expect(s.areaM2).toBe(27);
    expect(s.moduleTypes).toEqual([{ type: "bedroom", count: 2 }, { type: "kitchen", count: 1 }]);
    expect(s.renders.map((r) => [r.id, !!r.imageUrl, r.storagePath])).toEqual([
      ["r1", true, null],
      ["r2", false, "u/p/r2.jpg"],
    ]);
    expect(s.finishLevel).toBe("premium");
  });

  it("handles empty / missing data", () => {
    const s = buildLockedSummary({ id: "p", name: "X", data: null });
    expect(s).toMatchObject({ modules: 0, areaM2: 0, renders: [], moduleTypes: [] });
  });

  it("export keeps the full data and drops image bytes from the summary", () => {
    const s = buildLockedSummary({ id: "p1", name: "Casa", data });
    const e = buildProjectExport(s, data, new Date("2026-12-03T00:00:00Z"));
    expect(e.format).toBe("modulca-project-export");
    expect(e.data).toBe(data);
    expect(JSON.stringify(e.summary)).not.toContain("base64");
  });

  it("file stem is ASCII", () => {
    expect(exportFileStem("Casă la munte / 2026")).toBe("casa-la-munte-2026");
    expect(exportFileStem("!!!")).toBe("project");
  });
});

const item = (id: string, updatedAt: string, extra: Partial<PlanProjectsResponse["projects"][number]> = {}) => ({
  id, name: id, thumbnail: null, createdAt: null, updatedAt, locked: false, lockedAt: null, chosen: false, lockedOnExplorer: false, ...extra,
});

describe("plan client helpers (5.14)", () => {
  it("UI only when enforced and schema ready", () => {
    const base = { enforced: true, schemaReady: true } as PlanProjectsResponse;
    expect(planUiActive(null)).toBe(false);
    expect(planUiActive({ ...base, enforced: false })).toBe(false);
    expect(planUiActive({ ...base, schemaReady: false })).toBe(false);
    expect(planUiActive(base)).toBe(true);
  });

  it("default pick = current active set, most recent first, capped", () => {
    const ps = [item("a", "2026-01-01"), item("b", "2026-03-01"), item("c", "2026-02-01", { locked: true })];
    expect(defaultActivePick(ps, 1)).toEqual(["b"]);
    expect(defaultActivePick(ps, -1)).toEqual(["b", "a"]);
  });

  it("explorer mode uses the pre-downgrade preview", () => {
    const ps = [item("a", "2026-05-01", { lockedOnExplorer: true }), item("b", "2026-01-01")];
    expect(defaultActivePick(ps, 2, "explorer")).toEqual(["b"]);
  });

  it("all locked → most recent overall", () => {
    const ps = [item("a", "2026-01-01", { locked: true }), item("b", "2026-03-01", { locked: true })];
    expect(defaultActivePick(ps, 1)).toEqual(["b"]);
  });
});
