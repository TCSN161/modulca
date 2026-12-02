import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  buildRenderPath,
  projectRenderPrefix,
  safePathSegment,
  extForDataUrl,
  isStoredRender,
  isLegacyInlineRender,
  toPersistedRender,
  needsSignedUrl,
  renderPathsInProject,
  dataUrlToBlob,
  isBucketMissingError,
  uploadRenderDataUrl,
  signRenderPaths,
  removeProjectRenderFolder,
  isRenderStorageAvailable,
  _resetRenderStorageFlag,
  SIGNED_URL_REFRESH_MS,
} from "./renderStorage";

const UID = "6f1c2d3e-0000-4000-8000-000000000001";
const PID = "9a8b7c6d-0000-4000-8000-000000000002";

beforeEach(() => _resetRenderStorageFlag());

describe("path builder", () => {
  it("builds userId/projectId/renderId.ext", () => {
    expect(buildRenderPath(UID, PID, "express-1a2b3c4d-interior")).toBe(`${UID}/${PID}/express-1a2b3c4d-interior.jpg`);
    expect(buildRenderPath(UID, PID, "r1", "webp")).toBe(`${UID}/${PID}/r1.webp`);
    expect(projectRenderPrefix(UID, PID)).toBe(`${UID}/${PID}/`);
  });

  it("neutralises separators and traversal in segments", () => {
    expect(buildRenderPath(UID, PID, "../../other/x")).toBe(`${UID}/${PID}/______other_x.jpg`);
    expect(safePathSegment("render 1.png")).toBe("render_1_png");
  });

  it("rejects empty segments", () => {
    expect(() => buildRenderPath("", PID, "r1")).toThrow();
    expect(() => buildRenderPath(UID, PID, "///")).toThrow();
  });

  it("picks the extension from the data URI type", () => {
    expect(extForDataUrl("data:image/jpeg;base64,AA")).toBe("jpg");
    expect(extForDataUrl("data:image/png;base64,AA")).toBe("png");
    expect(extForDataUrl("data:image/webp;base64,AA")).toBe("webp");
    expect(extForDataUrl("https://x/y.png")).toBe("jpg");
  });
});

describe("legacy detection + row shape", () => {
  const inline = { id: "a", imageUrl: "data:image/jpeg;base64,AAAA" };
  const stored = { id: "b", imageUrl: "data:image/jpeg;base64,AAAA", storagePath: `${UID}/${PID}/b.jpg`, urlExpiresAt: 5 };
  const remote = { id: "c", imageUrl: "https://example.com/c.jpg" };

  it("old base64 renders are legacy, stored and http ones are not", () => {
    expect(isLegacyInlineRender(inline)).toBe(true);
    expect(isLegacyInlineRender(stored)).toBe(false);
    expect(isLegacyInlineRender(remote)).toBe(false);
    expect(isStoredRender(stored)).toBe(true);
    expect(isStoredRender({ id: "d", imageUrl: "", storagePath: "" })).toBe(false);
  });

  it("persisted shape drops the image bytes and the expiry only for stored renders", () => {
    const row = toPersistedRender({ ...stored, label: "Living" });
    expect(row).toEqual({ id: "b", imageUrl: "", storagePath: `${UID}/${PID}/b.jpg`, label: "Living" });
    expect(toPersistedRender(inline)).toBe(inline);
    expect(toPersistedRender(remote)).toBe(remote);
  });

  it("needsSignedUrl: empty or near-expiry signed URL yes, local copy no", () => {
    const now = 1_000_000_000;
    const path = `${UID}/${PID}/b.jpg`;
    expect(needsSignedUrl({ id: "x", imageUrl: "", storagePath: path }, now)).toBe(true);
    expect(needsSignedUrl({ id: "x", imageUrl: "data:image/jpeg;base64,A", storagePath: path }, now)).toBe(false);
    expect(needsSignedUrl({ id: "x", imageUrl: "https://s/sig", storagePath: path, urlExpiresAt: now + SIGNED_URL_REFRESH_MS * 2 }, now)).toBe(false);
    expect(needsSignedUrl({ id: "x", imageUrl: "https://s/sig", storagePath: path, urlExpiresAt: now + 1000 }, now)).toBe(true);
    expect(needsSignedUrl(inline, now)).toBe(false);
  });

  it("renderPathsInProject keeps only this project's folder", () => {
    const list = [stored, inline, { id: "e", imageUrl: "", storagePath: `${UID}/other/e.jpg` }];
    expect(renderPathsInProject(list, UID, PID)).toEqual([`${UID}/${PID}/b.jpg`]);
  });
});

describe("dataUrlToBlob / errors", () => {
  it("decodes base64 with the MIME type", async () => {
    const blob = dataUrlToBlob("data:image/jpeg;base64,AAEC");
    expect(blob.type).toBe("image/jpeg");
    expect(blob.size).toBe(3);
  });

  it("detects a missing bucket", () => {
    expect(isBucketMissingError({ message: "Bucket not found" })).toBe(true);
    expect(isBucketMissingError({ statusCode: "404", error: "Bucket not found", message: "x" })).toBe(true);
    expect(isBucketMissingError({ message: "new row violates row-level security policy" })).toBe(false);
  });
});

function fakeStorage(overrides: Record<string, unknown> = {}) {
  const api = {
    upload: vi.fn(async () => ({ data: { path: "p" }, error: null })),
    createSignedUrls: vi.fn(async (paths: string[]) => ({
      data: paths.map((p) => ({ path: p, signedUrl: `https://sb/sign/${p}?token=t`, error: null })),
      error: null,
    })),
    remove: vi.fn(async () => ({ data: [], error: null })),
    list: vi.fn(async () => ({ data: [{ name: "a.jpg" }, { name: "b.jpg" }], error: null })),
    ...overrides,
  };
  const from = vi.fn(() => api);
  return { client: { storage: { from } } as never, api, from };
}

describe("storage operations", () => {
  it("uploads a JPEG blob with upsert to project-renders", async () => {
    const { client, api, from } = fakeStorage();
    const res = await uploadRenderDataUrl(client, `${UID}/${PID}/r1.jpg`, "data:image/jpeg;base64,AAEC");
    expect(res).toEqual({ ok: true });
    expect(from).toHaveBeenCalledWith("project-renders");
    const [path, blob, opts] = api.upload.mock.calls[0] as unknown as [string, Blob, { contentType: string; upsert: boolean }];
    expect(path).toBe(`${UID}/${PID}/r1.jpg`);
    expect(blob.size).toBe(3);
    expect(opts).toMatchObject({ contentType: "image/jpeg", upsert: true });
  });

  it("a missing bucket turns storage off for the page load", async () => {
    const { client, api } = fakeStorage({ upload: vi.fn(async () => ({ data: null, error: { message: "Bucket not found" } })) });
    const res = await uploadRenderDataUrl(client, `${UID}/${PID}/r1.jpg`, "data:image/jpeg;base64,AAEC");
    expect(res.ok).toBe(false);
    expect(isRenderStorageAvailable()).toBe(false);
    await uploadRenderDataUrl(client, `${UID}/${PID}/r2.jpg`, "data:image/jpeg;base64,AAEC");
    expect(api.upload).toHaveBeenCalledTimes(1);
  });

  it("signs paths in one call", async () => {
    const { client, api } = fakeStorage();
    const urls = await signRenderPaths(client, ["a/b/c.jpg"]);
    expect(api.createSignedUrls).toHaveBeenCalledTimes(1);
    expect(urls.get("a/b/c.jpg")).toContain("token=");
  });

  it("removes every object in the project folder", async () => {
    const { client, api } = fakeStorage();
    expect(await removeProjectRenderFolder(client, UID, PID)).toBe(true);
    expect(api.list).toHaveBeenCalledWith(`${UID}/${PID}`, { limit: 1000 });
    expect(api.remove).toHaveBeenCalledWith([`${UID}/${PID}/a.jpg`, `${UID}/${PID}/b.jpg`]);
  });
});
