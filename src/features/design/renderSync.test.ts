import { describe, it, expect, vi, beforeEach } from "vitest";

const { storageApi, state } = vi.hoisted(() => ({
  storageApi: {
    upload: vi.fn(),
    createSignedUrls: vi.fn(),
    remove: vi.fn(),
    list: vi.fn(),
  },
  // demo while modules load (the auth store wires listeners at import), off in beforeEach
  state: { demo: true },
}));
vi.mock("@/shared/lib/supabase", () => ({
  get isDemoMode() {
    return state.demo;
  },
  getSupabase: () => (state.demo ? null : { storage: { from: () => storageApi } }),
}));

const { mockSaveProject } = vi.hoisted(() => ({ mockSaveProject: vi.fn() }));
vi.mock("@/features/auth/projectService", () => ({
  saveProject: (...args: unknown[]) => mockSaveProject(...args),
}));
vi.mock("./components/render/renderImage", () => ({ toJpegDataUrl: vi.fn(async (s: string) => s) }));

import { useDesignStore, type SavedRender } from "./store";
import { useAuthStore } from "@/features/auth/store";
import { migrateInlineRenders, ensureRenderUrls, deleteSavedRender, _resetRenderSync, isCloudProjectId } from "./renderSync";
import { persistSavedRender } from "./renderPersistence";
import { saveActiveProject } from "./projectSnapshot";
import { _resetRenderStorageFlag } from "./renderStorage";

const UID = "6f1c2d3e-0000-4000-8000-000000000001";
const PID = "9a8b7c6d-0000-4000-8000-000000000002";
const DATA = "data:image/jpeg;base64,AAEC";

const designInitial = useDesignStore.getState();
const authInitial = useAuthStore.getState();

const render = (id: string, extra: Partial<SavedRender> = {}): SavedRender => ({
  id,
  imageUrl: DATA,
  label: "Living",
  engine: "cloudflare-klein",
  moduleType: "living",
  createdAt: "2026-12-02T10:00:00.000Z",
  ...extra,
});

beforeEach(() => {
  state.demo = false;
  useDesignStore.setState(designInitial, true);
  useAuthStore.setState({ ...authInitial, isAuthenticated: true, userId: UID, userTier: "premium" } as never, true);
  localStorage.clear();
  _resetRenderSync();
  _resetRenderStorageFlag();
  storageApi.upload.mockReset().mockResolvedValue({ data: {}, error: null });
  storageApi.createSignedUrls.mockReset().mockImplementation(async (paths: string[]) => ({
    data: paths.map((p) => ({ path: p, signedUrl: `https://sb/sign/${p}`, error: null })),
    error: null,
  }));
  storageApi.remove.mockReset().mockResolvedValue({ data: [], error: null });
  mockSaveProject.mockReset().mockResolvedValue({ ok: true, value: { id: PID, name: "Casa" } });
});

describe("isCloudProjectId", () => {
  it("only real project ids", () => {
    expect(isCloudProjectId(PID)).toBe(true);
    expect(isCloudProjectId("demo")).toBe(false);
    expect(isCloudProjectId("local-123")).toBe(false);
    expect(isCloudProjectId(undefined)).toBe(false);
  });
});

describe("new render (signed in)", () => {
  it("is uploaded and the project row keeps only the path", async () => {
    const res = await persistSavedRender(render("r1"), PID);
    expect(res).toEqual({ ok: true, cloud: true });
    expect(storageApi.upload.mock.calls[0][0]).toBe(`${UID}/${PID}/r1.jpg`);
    const row = mockSaveProject.mock.calls[0][1].data.savedRenders as SavedRender[];
    expect(row[0]).toMatchObject({ id: "r1", imageUrl: "", storagePath: `${UID}/${PID}/r1.jpg`, engine: "cloudflare-klein" });
    expect(JSON.stringify(mockSaveProject.mock.calls[0][1].data)).not.toContain("base64");
    // localStorage has no image bytes either; the in-memory copy still shows the image
    expect(localStorage.getItem("modulca-design:demo")).not.toContain("base64");
    expect(useDesignStore.getState().savedRenders[0].imageUrl).toBe(DATA);
  });

  it("falls back to inline base64 when the bucket is missing (SQL not applied)", async () => {
    storageApi.upload.mockResolvedValue({ data: null, error: { message: "Bucket not found" } });
    await persistSavedRender(render("r1"), PID);
    const row = mockSaveProject.mock.calls[0][1].data.savedRenders as SavedRender[];
    expect(row[0].imageUrl).toBe(DATA);
    expect(row[0].storagePath).toBeUndefined();
  });

  it("demo mode keeps local data URLs and never touches Storage", async () => {
    state.demo = true;
    useAuthStore.setState({ isAuthenticated: false, userId: null } as never);
    const res = await persistSavedRender(render("r1"), "demo");
    expect(res).toEqual({ ok: true, cloud: false });
    expect(storageApi.upload).not.toHaveBeenCalled();
    expect(useDesignStore.getState().savedRenders[0].imageUrl).toBe(DATA);
    expect(localStorage.getItem("modulca-design:demo")).toContain("base64");
  });
});

describe("lazy migration of old projects", () => {
  it("uploads inline renders before the next save and writes paths", async () => {
    useDesignStore.setState({ savedRenders: [render("old1"), render("old2"), render("web", { imageUrl: "https://x/y.jpg" })] });
    await saveActiveProject(UID, "Casa", PID);
    expect(storageApi.upload).toHaveBeenCalledTimes(2);
    const row = mockSaveProject.mock.calls[0][1].data.savedRenders as SavedRender[];
    expect(row.map((r) => r.storagePath)).toEqual([`${UID}/${PID}/old1.jpg`, `${UID}/${PID}/old2.jpg`, undefined]);
    expect(row[2].imageUrl).toBe("https://x/y.jpg");
  });

  it("a failed upload leaves the render inline for a later try", async () => {
    storageApi.upload.mockResolvedValueOnce({ data: null, error: { message: "network" } });
    useDesignStore.setState({ savedRenders: [render("old1"), render("old2")] });
    expect(await migrateInlineRenders(UID, PID)).toBe(1);
    const list = useDesignStore.getState().savedRenders;
    expect(list[0].storagePath).toBeUndefined();
    expect(list[1].storagePath).toBe(`${UID}/${PID}/old2.jpg`);
  });

  it("does nothing for an unsaved project (no id yet)", async () => {
    useDesignStore.setState({ savedRenders: [render("old1")] });
    await saveActiveProject(UID, "Casa");
    expect(storageApi.upload).not.toHaveBeenCalled();
  });
});

describe("signed URLs on load", () => {
  it("fills imageUrl for stored renders loaded from the row", async () => {
    useDesignStore.setState({ savedRenders: [render("r1", { imageUrl: "", storagePath: `${UID}/${PID}/r1.jpg` })] });
    await ensureRenderUrls();
    const r = useDesignStore.getState().savedRenders[0];
    expect(r.imageUrl).toBe(`https://sb/sign/${UID}/${PID}/r1.jpg`);
    expect(r.urlExpiresAt).toBeGreaterThan(Date.now());
  });
});

describe("deleteSavedRender", () => {
  it("removes the render and its object", async () => {
    useDesignStore.setState({ savedRenders: [render("r1", { storagePath: `${UID}/${PID}/r1.jpg` }), render("r2")] });
    await deleteSavedRender("r1");
    expect(useDesignStore.getState().savedRenders.map((r) => r.id)).toEqual(["r2"]);
    expect(storageApi.remove).toHaveBeenCalledWith([`${UID}/${PID}/r1.jpg`]);
  });

  it("never deletes outside the user's folder", async () => {
    useDesignStore.setState({ savedRenders: [render("r1", { storagePath: `someone-else/${PID}/r1.jpg` })] });
    await deleteSavedRender("r1");
    expect(storageApi.remove).not.toHaveBeenCalled();
  });
});
