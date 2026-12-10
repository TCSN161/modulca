import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useAuthStore } from "@/features/auth/store";
import { VIEW_IDS, cleanViewerPrefs, removeSavedView, type SavedView } from "../../viewerPrefs";
import { savedViewPrompt, savedViewSize } from "./savedViewRequest";
import { useSavedViewRender } from "./useSavedViewRender";

vi.mock("../../renderPersistence", () => ({ persistSavedRender: vi.fn(async () => ({ ok: true, cloud: false })) }));
vi.mock("@/shared/lib/authHeaders", () => ({ authHeaders: async () => ({}) }));
vi.mock("./renderImage", async (original) => ({ ...(await original<typeof import("./renderImage")>()), toJpegDataUrl: async (s: string) => s }));

const view: SavedView = { id: "v1", view: "facade", position: [0, 1, 2], target: [0, 0, 0], size: [800, 450], createdAt: 1 };
const job = { frame: "data:image/png;base64,AAAA", prompt: "p", width: 1024, height: 576, count: 3, label: "Facade", moduleType: "bedroom" };

describe("saved view request", () => {
  it("says what the picture is and keeps the camera, for every view", () => {
    for (const v of VIEW_IDS) {
      const p = savedViewPrompt({ view: v, moduleLabels: ["BEDROOM", "BEDROOM"], roomLabel: "bedroom", styleName: "Scandinavian", facade: "charcoal" });
      expect(p).toMatch(/^Turn this/);
      expect(p).toMatch(/keep the exact/i);
      expect(p.length).toBeLessThanOrEqual(700);
      expect(p.includes("charcoal")).toBe(["exterior", "facade", "axo"].includes(v));
    }
  });

  it("names the room in plain English", () => {
    const p = savedViewPrompt({ view: "rooms", moduleLabels: ["LIVING"], roomLabel: "living", styleName: "modern", facade: "larch" });
    expect(p).toContain("view of the living room of a timber module");
  });

  it("keeps the shape of the saved view, long side at most 1024", () => {
    expect(savedViewSize(view, 2048)).toEqual({ width: 1024, height: 576 });
    expect(savedViewSize({ size: [375, 600] }, 1024)).toEqual({ width: 640, height: 1024 });
    expect(savedViewSize({}, 1024)).toEqual({ width: 1024, height: 576 });
  });

  it("deletes one view and drops a thumbnail that is not a small image", () => {
    expect(removeSavedView({ facade: "white", savedViews: [view] }, "v1")).toEqual({ facade: "white", savedViews: [] });
    const cleaned = cleanViewerPrefs({ savedViews: [{ ...view, thumb: "https://example.test/x.png" }] });
    expect(cleaned.savedViews![0]).toEqual(view);
  });
});

describe("useSavedViewRender", () => {
  const fetchMock = vi.fn();
  const bodies = () => fetchMock.mock.calls.map((c) => JSON.parse(c[1].body));

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    URL.createObjectURL = vi.fn(() => `blob:${Math.random()}`);
    // plain object: jsdom's Blob and Node's Response do not mix
    fetchMock.mockImplementation(async () => ({
      ok: true,
      headers: new Headers({ "x-ai-engine": "cloudflare-klein-img2img" }),
      blob: async () => new Blob([new Uint8Array(600)], { type: "image/jpeg" }),
    }));
    useAuthStore.setState({ userTier: "premium", monthlyRenderCount: 0 });
  });
  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  it("sends one klein request per variant, each with its own seed, and counts them", async () => {
    const { result } = renderHook(() => useSavedViewRender("demo"));
    await act(() => result.current.render(job));
    expect(bodies()).toHaveLength(3);
    expect(bodies().every((b) => b.engine === "cloudflare-klein" && b.baseImage === job.frame)).toBe(true);
    expect(new Set(bodies().map((b) => b.seed)).size).toBe(3);
    expect(result.current.variants).toHaveLength(3);
    expect(useAuthStore.getState().monthlyRenderCount).toBe(3);
  });

  it("stops at the monthly limit", async () => {
    useAuthStore.setState({ userTier: "free", monthlyRenderCount: 10_000 });
    const { result } = renderHook(() => useSavedViewRender("demo"));
    await act(() => result.current.render(job));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current.error).toBe("quota");
  });

  it("stops after a refused request and keeps the server message", async () => {
    fetchMock.mockImplementation(async () => Response.json({ error: "Render limit reached" }, { status: 429 }));
    const { result } = renderHook(() => useSavedViewRender("demo"));
    await act(() => result.current.render(job));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.current.error).toEqual({ message: "Render limit reached" });
    expect(useAuthStore.getState().monthlyRenderCount).toBe(0);
  });
});
