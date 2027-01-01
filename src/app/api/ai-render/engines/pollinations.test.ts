import { afterEach, describe, expect, it, vi } from "vitest";
import { pollinationsEngine, pollinationsSeed } from "./pollinations";

afterEach(() => { vi.unstubAllGlobals(); });

describe("pollinations seed", () => {
  it("keeps small seeds, brings our Date.now() seeds under the limit, always the same way", () => {
    expect(pollinationsSeed("42")).toBe(42);
    const big = pollinationsSeed("1767235613000");
    expect(big).toBeLessThanOrEqual(2147483647);
    expect(big).toBeGreaterThan(0);
    expect(pollinationsSeed("1767235613000")).toBe(big);
    expect(pollinationsSeed("not a number")).toBe(0);
  });

  it("sends the smaller seed", async () => {
    const f = vi.fn(async (...args: [string, RequestInit?]) => args && new Response(new Uint8Array(9000), { headers: { "content-type": "image/jpeg" } }));
    vi.stubGlobal("fetch", f);
    const r = await pollinationsEngine({ prompt: "garden office", width: 1024, height: 576, seed: "1767235613000" });
    expect(r?.engine).toBe("pollinations");
    expect(Number(new URL(f.mock.calls[0][0]).searchParams.get("seed"))).toBe(pollinationsSeed("1767235613000"));
  });
});
