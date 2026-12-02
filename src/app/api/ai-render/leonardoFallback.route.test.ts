/**
 * 3.14 — Leonardo Depth = fallback 2 of the 3D → render chain:
 *   cloudflare-klein → ai-horde (ControlNet depth) → leonardo-depth.
 * Engines are mocked; the only fetch is Leonardo GET /me (balance), stubbed.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const h = vi.hoisted(() => ({
  ctx: { userId: "u1", tier: "free", effectiveTier: "free", quotaSubject: "user:u1" },
  ok: new Set<string>(),
  calls: [] as string[],
}));

vi.mock("@/shared/server/serverTier", () => ({ getServerTier: vi.fn(async () => h.ctx) }));
vi.mock("@/shared/server/quota", () => ({
  checkAndConsumeQuota: vi.fn(async () => ({ allowed: true, kind: "render", limits: { day: -1, month: -1 }, used: { day: 0, month: 0 }, source: "memory" })),
  refundQuota: vi.fn(async () => {}),
  quotaExceededResponse: () => new Response("{}", { status: 429 }),
}));
vi.mock("./engines/renderLogger", () => ({ logRender: vi.fn() }));
vi.mock("./engines/renderCache", () => ({ makeCacheKey: () => "k", getCachedRender: vi.fn(async () => null), cacheResult: vi.fn() }));

function fake(id: string) {
  return vi.fn(async () => {
    h.calls.push(id);
    if (id === "leonardo-depth" && h.ok.has(id)) {
      const { recordLeonardoSpend } = await import("./engines/leonardoBudget");
      recordLeonardoSpend("leonardo-depth", 12);
    }
    return h.ok.has(id) ? { buffer: Buffer.alloc(20000, 1), contentType: "image/png", engine: id, costUsd: 0 } : null;
  });
}
vi.mock("./engines/leonardoDepth", async () => {
  const { isLeonardoDepthAvailable } = await import("./engines/leonardoBudget");
  return {
    LEONARDO_DEPTH_ENTRY: {
      fn: fake("leonardo-depth"),
      info: { id: "leonardo-depth", label: "x", description: "x", speed: "medium" },
      estimatedCostUsd: 0,
      available: () => isLeonardoDepthAvailable(),
    },
  };
});
vi.mock("./engines/replicateStructure", () => ({ replicateDepthEngine: fake("replicate-depth"), replicateCannyEngine: fake("replicate-canny") }));
vi.mock("./engines/stability", () => ({ stabilityEngine: fake("stability"), stabilityStructureEngine: fake("stability-structure") }));
vi.mock("./engines/pollinations", () => ({ pollinationsEngine: fake("pollinations") }));
vi.mock("./engines/aihorde", () => ({ aiHordeEngine: fake("ai-horde") }));
vi.mock("./engines/together", () => ({ togetherEngine: fake("together") }));
vi.mock("./engines/leonardo", () => ({ leonardoEngine: fake("leonardo") }));
vi.mock("./engines/fal", () => ({ falEngine: fake("fal") }));
vi.mock("./engines/cloudflare", () => ({ cloudflareEngine: fake("cloudflare") }));
vi.mock("./engines/cloudflareKlein", () => ({ cloudflareKleinEngine: fake("cloudflare-klein") }));
vi.mock("./engines/replicate", () => ({ replicateEngine: fake("replicate") }));
vi.mock("./engines/huggingface", () => ({ huggingfaceEngine: fake("huggingface") }));
vi.mock("./engines/segmind", () => ({ segmindEngine: fake("segmind") }));
vi.mock("./engines/openai", () => ({ openaiEngine: fake("openai") }));
vi.mock("./engines/blackforest", () => ({ blackforestEngine: fake("blackforest") }));
vi.mock("./engines/deepinfra", () => ({ deepinfraEngine: fake("deepinfra") }));
vi.mock("./engines/fireworks", () => ({ fireworksEngine: fake("fireworks") }));
vi.mock("./engines/prodia", () => ({ prodiaEngine: fake("prodia") }));
vi.mock("./engines/gemini", () => ({ geminiEngine: fake("gemini") }));

const baseImage = "data:image/jpeg;base64," + Buffer.from("rgb").toString("base64");
async function post() {
  const { POST } = await import("./route");
  const r = new Request("http://x/api/ai-render", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: "photoreal house", width: 1024, height: 576, baseImage }),
  }) as Request & { nextUrl: URL };
  r.nextUrl = new URL(r.url);
  return POST(r as never);
}
const asTier = (tier: string) => { h.ctx = { ...h.ctx, tier, effectiveTier: tier }; };

let tokens: number | null = 2917;
const fetchSpy = vi.fn(async (url: string) => {
  if (String(url).endsWith("/api/rest/v1/me") && tokens !== null) {
    return new Response(JSON.stringify({ user_details: [{ apiPaidTokens: tokens, apiSubscriptionTokens: 0 }] }), { status: 200 });
  }
  if (String(url).endsWith("/api/rest/v1/me")) return new Response("{}", { status: 500 });
  throw new Error(`unexpected network call in test: ${url}`);
});

beforeEach(async () => {
  h.calls = []; h.ok = new Set(["leonardo-depth", "cloudflare"]); tokens = 2917;
  asTier("free");
  vi.unstubAllEnvs();
  for (const k of ["REPLICATE_API_TOKEN", "STABILITY_API_KEY", "AI_ENGINES_DISABLED", "LEONARDO_MIN_TOKENS", "LEONARDO_DEPTH_MONTHLY_CAP"]) vi.stubEnv(k, "");
  vi.stubEnv("LEONARDO_API_KEY", "leo-test");
  vi.stubGlobal("fetch", fetchSpy);
  fetchSpy.mockClear();
  vi.spyOn(console, "info").mockImplementation(() => {});
  (await import("./engines/creditManager")).__resetCreditManagerState();
  (await import("./engines/leonardoBudget")).__resetLeonardoBudget();
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("3.14 — leonardo-depth is fallback 2 for 3D renders", () => {
  for (const tier of ["guest_free", "free", "premium", "constructor"]) {
    it(`${tier}: klein + horde fail → leonardo-depth renders, header lists both`, async () => {
      asTier(tier);
      const res = await post();
      expect(res.status).toBe(200);
      expect(res.headers.get("X-AI-Engine")).toBe("leonardo-depth");
      // paid tiers also try the unfunded-but-ungated fal mock in between
      const from = res.headers.get("X-AI-Fallback-From")!.split(",");
      expect(from[0]).toBe("cloudflare-klein");
      expect(from.at(-1)).toBe("ai-horde");
      expect(h.calls.indexOf("ai-horde")).toBeLessThan(h.calls.indexOf("leonardo-depth"));
      expect(res.headers.get("X-AI-Cost-Usd")).toBe("0");
    });
  }

  it("klein ok → Leonardo never called, no balance read", async () => {
    h.ok.add("cloudflare-klein");
    const res = await post();
    expect(res.headers.get("X-AI-Engine")).toBe("cloudflare-klein");
    expect(h.calls).toEqual(["cloudflare-klein"]);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("horde ok → Leonardo never called", async () => {
    h.ok.add("ai-horde");
    const res = await post();
    expect(res.headers.get("X-AI-Engine")).toBe("ai-horde");
    expect(h.calls).not.toContain("leonardo-depth");
  });

  it("no LEONARDO_API_KEY → skipped silently (not in X-AI-Fallback-From)", async () => {
    vi.stubEnv("LEONARDO_API_KEY", "");
    const res = await post();
    expect(res.headers.get("X-AI-Engine")).toBe("cloudflare");
    expect(h.calls).not.toContain("leonardo-depth");
    expect(res.headers.get("X-AI-Fallback-From")).toBe("cloudflare-klein,ai-horde");
  });

  it("balance below the floor (100 + 12) → skipped, falls to free text2img", async () => {
    tokens = 111;
    const res = await post();
    expect(h.calls).not.toContain("leonardo-depth");
    expect(res.headers.get("X-AI-Engine")).toBe("cloudflare");
  });

  it("balance unknown (/me fails) → fail closed, skipped", async () => {
    tokens = null;
    await post();
    expect(h.calls).not.toContain("leonardo-depth");
  });

  it("monthly cap reached → skipped", async () => {
    vi.stubEnv("LEONARDO_DEPTH_MONTHLY_CAP", "2");
    await post(); await post();
    h.calls = [];
    await post();
    expect(h.calls).not.toContain("leonardo-depth");
  });

  it("kill switch ENGINE_LEONARDO_DEPTH_DISABLED=1 → skipped", async () => {
    vi.stubEnv("ENGINE_LEONARDO_DEPTH_DISABLED", "1");
    await post();
    expect(h.calls).not.toContain("leonardo-depth");
  });
});
