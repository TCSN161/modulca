// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ refunds: 0 }));

vi.mock("@/shared/server/serverTier", () => ({
  getServerTier: vi.fn(async () => ({ userId: null, tier: "guest_free", effectiveTier: "guest_free", quotaSubject: "ip:x" })),
}));
vi.mock("@/shared/server/costCap", () => ({
  COST_CAP_HEADER: "X-Cost-Cap", getCostCapState: vi.fn(async () => ({ level: "ok" })), recordUserCost: vi.fn(),
}));
vi.mock("./quotaGuard", () => ({
  consumeAiCallQuota: vi.fn(async () => ({ allowed: true })),
  refundAiCall: vi.fn(async () => { h.refunds++; }),
}));
vi.mock("./engine", () => ({
  buildRAGContext: vi.fn(async () => ({ context: "", articlesUsed: [] })),
  getConsultantConfig: () => ({ maxArticles: 1, maxChars: 100, maxTokens: 100 }),
  getConsultantLevel: () => "free",
  getLocalAnswer: vi.fn(async () => "library"),
  getSystemPrompt: () => "system",
}));

import { POST } from "./route";

const ask = (text: string) =>
  POST(new Request("http://x/api/consultant", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", content: text }] }) }) as never);

describe("consultant when the free engine is busy", () => {
  beforeEach(() => { h.refunds = 0; vi.spyOn(console, "error").mockImplementation(() => {}); vi.spyOn(console, "warn").mockImplementation(() => {}); });
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it("429 from Groq → 503 consultant_busy, question given back, no other engine called", async () => {
    vi.stubEnv("GROQ_API_KEY", "test");
    const fetchMock = vi.fn(async (_url: string) => new Response("rate limit", { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);
    const res = await ask("a busy question");
    expect(res.status).toBe(503);
    expect((await res.json()).code).toBe("consultant_busy");
    expect(h.refunds).toBe(1);
    expect(fetchMock.mock.calls.map((c) => new URL(c[0]).host)).toEqual(["api.groq.com"]);
  });

  it("no engine configured → short answer from our library", async () => {
    vi.stubEnv("GROQ_API_KEY", "");
    const res = await ask("an offline question");
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ provider: "local-kb", reply: "library" });
  });
});
