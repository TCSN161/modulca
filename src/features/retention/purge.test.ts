// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
import { isRetentionEnabled, runRetention } from "./purge";

const now = new Date("2027-03-01T08:30:00Z");
const ago = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();

type Row = Record<string, unknown>;
let tables: Record<string, Row[]>;
let files: Record<string, string[]>;
let failFolder: string | null;
let onList: (() => void) | null;

/** Small in-memory database: filters really filter, so a wrong date or column shows up in the result. */
function db() {
  const query = (table: string) => {
    const tests: ((r: Row) => boolean)[] = [];
    let max = Infinity;
    let remove = false;
    const run = () => {
      const all = tables[table].filter((r) => tests.every((t) => t(r)));
      if (remove) tables[table] = tables[table].filter((r) => !all.includes(r));
      return { data: all.slice(0, max).map((r) => ({ ...r })), count: all.length, error: null };
    };
    const q = {
      select: () => q,
      delete: () => { remove = true; return q; },
      lt: (c: string, v: string) => { tests.push((r) => r[c] != null && String(r[c]) < v); return q; },
      eq: (c: string, v: unknown) => { tests.push((r) => r[c] === v); return q; },
      neq: (c: string, v: unknown) => { tests.push((r) => r[c] !== v); return q; },
      in: (c: string, v: unknown[]) => { tests.push((r) => v.includes(r[c])); return q; },
      order: () => q,
      limit: (n: number) => { max = n; return q; },
      maybeSingle: async () => ({ data: run().data[0] ? { ...run().data[0] } : null, error: null }),
      then: (ok: (v: unknown) => unknown, no?: (e: unknown) => unknown) => Promise.resolve(run()).then(ok, no),
    };
    return q;
  };
  return {
    from: query,
    storage: {
      from: (bucket: string) => ({
        list: async (folder: string) => {
          if (folder === failFolder) return { data: null, error: { message: "storage down" } };
          onList?.();
          return { data: files[bucket].filter((f) => f.startsWith(`${folder}/`)).map((f) => ({ name: f.slice(folder.length + 1), id: f })), error: null };
        },
        remove: async (paths: string[]) => { files[bucket] = files[bucket].filter((f) => !paths.includes(f)); return { error: null }; },
      }),
    },
  };
}
const run = (execute: boolean) => runRetention(db(), { now, execute });
const ids = (table: string) => tables[table].map((r) => r.id);

beforeEach(() => {
  failFolder = null;
  onList = null;
  tables = {
    render_logs: [{ id: "log-old", created_at: ago(91) }, { id: "log-new", created_at: ago(89) }],
    render_cache: [{ id: "c-old", created_at: ago(91), storage_path: "cache/old.jpg" }, { id: "c-new", created_at: ago(89), storage_path: "cache/new.jpg" }],
    profiles: [{ id: "u1", deleted_at: null }, { id: "closing", deleted_at: ago(40) }],
    package_orders: [],
    projects: [
      { id: "live", user_id: "u1", deleted_at: null, data: {} },
      { id: "recent", user_id: "u1", deleted_at: ago(29), data: {} },
      { id: "old", user_id: "u1", deleted_at: ago(31), data: {} },
    ],
  };
  files = { renders: ["cache/old.jpg", "cache/new.jpg"], "project-renders": ["u1/old/a.jpg", "u1/live/b.jpg"] };
});

describe("retention", () => {
  it("is on only for exactly 1", () => {
    expect(["", "0", "true", undefined].map((v) => isRetentionEnabled({ RETENTION_PURGE_ENABLED: v }))).toEqual([false, false, false, false]);
    expect(isRetentionEnabled({ RETENTION_PURGE_ENABLED: "1" })).toBe(true);
  });

  it("report only: counts and changes nothing", async () => {
    const before = JSON.stringify([tables, files]);
    const r = await run(false);
    expect([r.mode, r.aiLog.due, r.pictureCache.due, r.trash.due]).toEqual(["report-only", 1, 1, 1]);
    expect([r.aiLog.deleted, r.pictureCache.deleted, r.trash.deleted]).toEqual([0, 0, 0]);
    expect(JSON.stringify([tables, files])).toBe(before);
  });

  it("deletes only what is past its term, files included", async () => {
    const r = await run(true);
    expect([r.aiLog.deleted, r.pictureCache.deleted, r.trash.deleted]).toEqual([1, 1, 1]);
    expect(ids("render_logs")).toEqual(["log-new"]);
    expect(ids("render_cache")).toEqual(["c-new"]);
    expect(ids("projects")).toEqual(["live", "recent"]);
    expect(files).toEqual({ renders: ["cache/new.jpg"], "project-renders": ["u1/live/b.jpg"] });
  });

  it("keeps a project whose pictures are used by a copy", async () => {
    tables.projects[0].data = { renders: [{ storagePath: "u1/old/a.jpg" }] };
    const r = await run(true);
    expect(r.trash).toMatchObject({ deleted: 0, kept: { usedByCopy: 1 } });
    expect(files["project-renders"]).toContain("u1/old/a.jpg");
  });

  it("keeps a project with an order, and projects of an account being closed", async () => {
    tables.package_orders.push({ id: "o1", project_id: "old" });
    tables.projects.push({ id: "theirs", user_id: "closing", deleted_at: ago(40), data: {} }, { id: "nobody", user_id: "gone", deleted_at: ago(40), data: {} });
    const r = await run(true);
    expect(r.trash).toMatchObject({ due: 3, deleted: 0, kept: { ordered: 1, accountClosing: 2 } });
    expect(ids("projects")).toHaveLength(5);
  });

  it("does not touch a project restored while it runs", async () => {
    onList = () => { tables.projects[2].deleted_at = null; };
    expect((await run(true)).trash.deleted).toBe(0);
    expect(ids("projects")).toContain("old");
    expect(files["project-renders"]).toContain("u1/old/a.jpg");
  });

  it("a project that fails stays, and the next one is still deleted", async () => {
    failFolder = "u1/old";
    tables.projects.push({ id: "old2", user_id: "u1", deleted_at: ago(31), data: {} });
    const r = await run(true);
    expect(r.trash).toMatchObject({ deleted: 1, error: "list files: storage down" });
    expect(ids("projects")).toEqual(["live", "recent", "old"]);
  });
});
