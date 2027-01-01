/**
 * 3.14 — leonardo-depth engine + prepaid token guard, all HTTP mocked.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { leonardoDepthEngine, leonardoSize, LEONARDO_VISION_XL, LEONARDO_DEPTH_PREPROCESSOR } from "./leonardoDepth";
import {
  __resetLeonardoBudget, getLeonardoBudgetState, isLeonardoBalanceOk, isLeonardoDepthAvailable,
  leonardoTokensLeft, recordLeonardoSpend, tokensFromMe, BALANCE_TTL_MS,
} from "./leonardoBudget";

const API = "https://cloud.leonardo.ai/api/rest/v1";
const env = (extra: Record<string, string> = {}) => ({ LEONARDO_API_KEY: "leo-test", ...extra });
const me = (t: number) => new Response(JSON.stringify({ user_details: [{ apiPaidTokens: t, apiSubscriptionTokens: 0 }] }), { status: 200 });

beforeEach(() => {
  __resetLeonardoBudget();
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); vi.useRealTimers(); });

describe("leonardoBudget — prepaid token guard", () => {
  it("reads apiPaidTokens + apiSubscriptionTokens from /me", () => {
    expect(tokensFromMe({ user_details: [{ apiPaidTokens: 2900, apiSubscriptionTokens: 17 }] })).toBe(2917);
    expect(tokensFromMe({})).toBeNull();
  });

  it("allows while the balance stays ≥ 100 after one render; blocks below", async () => {
    const f = vi.fn(async () => me(112));
    vi.stubGlobal("fetch", f);
    expect(await isLeonardoDepthAvailable(env(), 1000)).toBe(true); // 112 - 12 = 100
    recordLeonardoSpend("leonardo-depth", 12, 1000);
    expect(await isLeonardoDepthAvailable(env(), 2000)).toBe(false); // 100 - 12 < 100
    expect(f).toHaveBeenCalledTimes(1); // cached between reads
  });

  it("LEONARDO_MIN_TOKENS overrides the floor", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => me(500)));
    expect(await isLeonardoBalanceOk("leonardo-depth", env({ LEONARDO_MIN_TOKENS: "600" }), 1)).toBe(false);
  });

  it("re-reads /me after the TTL and resets the local spend", async () => {
    const f = vi.fn().mockResolvedValueOnce(me(1000)).mockResolvedValueOnce(me(950));
    vi.stubGlobal("fetch", f);
    expect(await leonardoTokensLeft(env(), 0)).toBe(1000);
    recordLeonardoSpend("leonardo-depth", 12, 0);
    expect(await leonardoTokensLeft(env(), 10)).toBe(988);
    expect(await leonardoTokensLeft(env(), BALANCE_TTL_MS + 1)).toBe(950);
  });

  it("fails closed when the balance was never read", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    expect(await isLeonardoDepthAvailable(env(), 1)).toBe(false);
  });

  it("401/402 on /me parks Leonardo", async () => {
    const f = vi.fn(async () => new Response("", { status: 402 }));
    vi.stubGlobal("fetch", f);
    expect(await isLeonardoDepthAvailable(env(), 1)).toBe(false);
    expect(getLeonardoBudgetState().parkedUntil).toBeGreaterThan(1);
  });

  it("monthly cap counts depth renders only, resets next month", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => me(2917)));
    const e = env({ LEONARDO_DEPTH_MONTHLY_CAP: "1" });
    const dec = Date.parse("2026-12-15T00:00:00Z");
    recordLeonardoSpend("leonardo", 3, dec);
    expect(await isLeonardoDepthAvailable(e, dec)).toBe(true);
    recordLeonardoSpend("leonardo-depth", 12, dec);
    expect(await isLeonardoDepthAvailable(e, dec)).toBe(false);
    expect(await isLeonardoDepthAvailable(e, Date.parse("2027-01-01T00:00:00Z"))).toBe(true);
  });

  it("no key → false without any network call", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    expect(await isLeonardoDepthAvailable({}, 1)).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });
});

describe("leonardoDepthEngine — request shape", () => {
  it("fits sizes to multiples of 8, long side 1024", () => {
    expect(leonardoSize(1024, 576)).toEqual({ width: 1024, height: 576 });
    expect(leonardoSize(1260, 1100)).toEqual({ width: 1024, height: 896 });
    expect(leonardoSize(NaN, 0)).toEqual({ width: 1024, height: 576 });
  });

  it("uploads the depth map, sends Vision XL + depth ControlNet, records tokens, cleans up", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    vi.stubEnv("LEONARDO_API_KEY", "leo-test");
    const calls: Array<{ url: string; method: string; body?: unknown }> = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      calls.push({ url, method, body: typeof init?.body === "string" ? JSON.parse(init.body) : init?.body });
      if (url === `${API}/init-image`) return new Response(JSON.stringify({ uploadInitImage: { id: "init1", url: "https://s3.test/up", fields: '{"key":"k"}' } }));
      if (url === "https://s3.test/up") return new Response(null, { status: 204 });
      if (url === `${API}/generations` && method === "POST") return new Response(JSON.stringify({ sdGenerationJob: { generationId: "gen1", apiCreditCost: 12 } }));
      if (url === `${API}/generations/gen1` && method === "GET") return new Response(JSON.stringify({ generations_by_pk: { status: "COMPLETE", generated_images: [{ url: "https://cdn.test/out.jpg" }] } }));
      if (url === "https://cdn.test/out.jpg") return new Response(new Uint8Array(20000), { headers: { "content-type": "image/jpeg" } });
      if (method === "DELETE") return new Response("{}");
      throw new Error(`unexpected ${method} ${url}`);
    }));
    const p = leonardoDepthEngine({
      prompt: "keep the exact camera", width: 1024, height: 576, seed: "7",
      baseImage: "data:image/jpeg;base64," + Buffer.from("rgb").toString("base64"),
      controlImage: "data:image/png;base64," + Buffer.from([0x89, 0x50, 1, 2]).toString("base64"),
      controlType: "depth",
    });
    await vi.advanceTimersByTimeAsync(3_100);
    const r = await p;
    await vi.runAllTimersAsync();
    expect(r?.engine).toBe("leonardo-depth");
    expect(r?.costUsd).toBe(0);
    expect(r?.contentType).toBe("image/jpeg");
    expect((calls[0].body as { extension: string }).extension).toBe("png"); // the depth map, not the RGB
    const gen = calls.find((c) => c.url === `${API}/generations` && c.method === "POST")!.body as Record<string, unknown>;
    expect(gen.modelId).toBe(LEONARDO_VISION_XL);
    expect(gen.alchemy).toBe(false);
    expect(gen.controlnets).toEqual([expect.objectContaining({ initImageId: "init1", preprocessorId: LEONARDO_DEPTH_PREPROCESSOR })]);
    expect(getLeonardoBudgetState().spentSinceRead).toBe(12);
    expect(calls.filter((c) => c.method === "DELETE").map((c) => c.url).sort()).toEqual([`${API}/generations/gen1`, `${API}/init-image/init1`]);
    // never calls anything that could buy tokens or change the plan
    for (const c of calls) expect(c.url).not.toMatch(/billing|subscription|purchase|top.?up|plan/i);
  });

  it("402 on generation → null and parks Leonardo", async () => {
    vi.stubEnv("LEONARDO_API_KEY", "leo-test");
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      if (url === `${API}/init-image`) return new Response(JSON.stringify({ uploadInitImage: { id: "i", url: "https://s3.test/up", fields: "{}" } }));
      if (url === "https://s3.test/up") return new Response(null, { status: 204 });
      if (url === `${API}/generations` && init?.method === "POST") return new Response("no tokens", { status: 402 });
      return new Response("{}");
    }));
    const r = await leonardoDepthEngine({ prompt: "x", width: 1024, height: 576, seed: "1", baseImage: "data:image/jpeg;base64,AAAA" });
    expect(r).toBeNull();
    expect(getLeonardoBudgetState().parkedUntil).toBeGreaterThan(Date.now());
    expect(getLeonardoBudgetState().spentSinceRead).toBe(0);
  });

  it("asks again while the uploaded picture is not on the CDN yet (404), then gives up", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] });
    vi.stubEnv("LEONARDO_API_KEY", "leo-test");
    vi.spyOn(console, "error").mockImplementation(() => {});
    for (const readyAt of [3, 99]) {
      let posts = 0;
      vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
        if (url === `${API}/init-image`) return new Response(JSON.stringify({ uploadInitImage: { id: "i", url: "https://s3.test/up", fields: "{}" } }));
        if (url === "https://s3.test/up") return new Response(null, { status: 204 });
        if (url === `${API}/generations` && init?.method === "POST") {
          return ++posts < readyAt
            ? new Response('{"error":"some init image urls were not available in the CDN bucket"}', { status: 404 })
            : new Response(JSON.stringify({ sdGenerationJob: { generationId: "g", apiCreditCost: 12 } }));
        }
        if (url === `${API}/generations/g` && init?.method !== "DELETE") return new Response(JSON.stringify({ generations_by_pk: { status: "COMPLETE", generated_images: [{ url: "https://cdn.test/o.jpg" }] } }));
        if (url === "https://cdn.test/o.jpg") return new Response(new Uint8Array(20000), { headers: { "content-type": "image/jpeg" } });
        return new Response("{}");
      }));
      const p = leonardoDepthEngine({ prompt: "x", width: 1024, height: 576, seed: "1", baseImage: "data:image/jpeg;base64,AAAA" });
      await vi.advanceTimersByTimeAsync(20_000);
      const r = await p;
      expect(posts).toBe(readyAt === 3 ? 3 : 4);
      expect(r?.engine).toBe(readyAt === 3 ? "leonardo-depth" : undefined);
    }
    expect(getLeonardoBudgetState().spentSinceRead).toBe(12); // only the accepted job
  });

  it("no baseImage → null, no call", async () => {
    vi.stubEnv("LEONARDO_API_KEY", "leo-test");
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    expect(await leonardoDepthEngine({ prompt: "x", width: 1, height: 1, seed: "1" })).toBeNull();
    expect(f).not.toHaveBeenCalled();
  });
});
