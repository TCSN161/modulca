/**
 * 8.03 — E2E_MOCK_RENDERS: static PNG, no engine, no quota; guarded on prod.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { isE2EMockRenders, e2eMockPng, E2E_MOCK_ENGINE } from "./engines/e2eMock";

const h = vi.hoisted(() => ({ engineCalls: 0, quotaCalls: 0 }));

vi.mock("@/shared/server/serverTier", () => ({
  getServerTier: vi.fn(async () => ({ userId: "u1", tier: "free", effectiveTier: "free", quotaSubject: "user:u1" })),
}));
vi.mock("@/shared/server/quota", () => ({
  checkAndConsumeQuota: vi.fn(async () => {
    h.quotaCalls++;
    return { allowed: true, kind: "render", limits: { day: 5, month: 50 }, used: { day: 1, month: 1 }, source: "memory" };
  }),
  refundQuota: vi.fn(async () => {}),
  quotaExceededResponse: () => new Response("{}", { status: 429 }),
}));
vi.mock("./engines/renderLogger", () => ({ logRender: vi.fn() }));
vi.mock("./engines/renderCache", () => ({
  makeCacheKey: () => "k", getCachedRender: vi.fn(async () => null), cacheResult: vi.fn(),
}));
vi.mock("./engines/cloudflare", () => ({
  cloudflareEngine: vi.fn(async () => {
    h.engineCalls++;
    return { buffer: Buffer.alloc(20000, 1), contentType: "image/jpeg", engine: "cloudflare-flux", costUsd: 0 };
  }),
}));

function nextReq(url: string, init?: RequestInit) {
  const r = new Request(url, init) as Request & { nextUrl: URL };
  r.nextUrl = new URL(url);
  return r as never;
}

describe("isE2EMockRenders guard", () => {
  it("is off by default and for any value other than 1/true", () => {
    expect(isE2EMockRenders({} as NodeJS.ProcessEnv)).toBe(false);
    expect(isE2EMockRenders({ E2E_MOCK_RENDERS: "yes" } as unknown as NodeJS.ProcessEnv)).toBe(false);
    expect(isE2EMockRenders({ E2E_MOCK_RENDERS: "1" } as unknown as NodeJS.ProcessEnv)).toBe(true);
  });
  it("is ignored on a Vercel production deployment unless allowed explicitly", () => {
    const prod = { E2E_MOCK_RENDERS: "1", VERCEL_ENV: "production" } as unknown as NodeJS.ProcessEnv;
    expect(isE2EMockRenders(prod)).toBe(false);
    expect(isE2EMockRenders({ ...prod, E2E_MOCK_RENDERS_ALLOW_PROD: "1" })).toBe(true);
    expect(isE2EMockRenders({ E2E_MOCK_RENDERS: "1", VERCEL_ENV: "preview" } as unknown as NodeJS.ProcessEnv)).toBe(true);
  });
  it("draws a valid PNG bigger than the client's 500 B floor", () => {
    const png = e2eMockPng();
    expect(png.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    expect(png.length).toBeGreaterThan(500);
    expect(png.length).toBeLessThan(20_000);
  });
});

describe("/api/ai-render with E2E_MOCK_RENDERS", () => {
  beforeEach(() => { h.engineCalls = 0; h.quotaCalls = 0; });
  afterEach(() => vi.unstubAllEnvs());

  it("POST img2img answers the mock PNG with the real headers, no engine, no quota", async () => {
    vi.stubEnv("E2E_MOCK_RENDERS", "1");
    const { POST } = await import("./route");
    const res = await POST(nextReq("http://x/api/ai-render", {
      method: "POST", body: JSON.stringify({ prompt: "house", baseImage: "data:image/jpeg;base64,AAAA" }),
    }));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    expect(res.headers.get("X-AI-Engine")).toBe(E2E_MOCK_ENGINE);
    expect(res.headers.get("X-AI-Mock")).toBe("1");
    expect(res.headers.get("X-AI-Mode")).toBe("img2img");
    expect((await res.arrayBuffer()).byteLength).toBe(e2eMockPng().length);
    expect(h.engineCalls).toBe(0);
    expect(h.quotaCalls).toBe(0);
  });

  it("GET text2img is mocked too", async () => {
    vi.stubEnv("E2E_MOCK_RENDERS", "1");
    const { GET } = await import("./route");
    const res = await GET(nextReq("http://x/api/ai-render?prompt=house&engine=cloudflare"));
    expect(res.headers.get("X-AI-Engine")).toBe(E2E_MOCK_ENGINE);
    expect(h.engineCalls).toBe(0);
  });

  it("without the flag the real engine chain runs", async () => {
    const { GET } = await import("./route");
    const res = await GET(nextReq("http://x/api/ai-render?prompt=house&engine=cloudflare"));
    expect(res.status).toBe(200);
    expect(res.headers.get("X-AI-Mock")).toBeNull();
    expect(h.engineCalls).toBe(1);
    expect(h.quotaCalls).toBe(1);
  });

  it("on Vercel production the flag alone does nothing", async () => {
    vi.stubEnv("E2E_MOCK_RENDERS", "1");
    vi.stubEnv("VERCEL_ENV", "production");
    const { GET } = await import("./route");
    const res = await GET(nextReq("http://x/api/ai-render?prompt=house&engine=cloudflare"));
    expect(res.headers.get("X-AI-Mock")).toBeNull();
    expect(h.engineCalls).toBe(1);
  });
});
