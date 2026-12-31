import { describe, expect, it } from "vitest";
import { projectLimitText, quotaReasonText, requestLocale, RENDER_HTTP_ERRORS } from "./quotaText";
import { quotaExceededResponse, type QuotaResult } from "@/shared/server/quota";
import { readApiError } from "@/features/design/components/render/useRenderEngine";

const req = (h: Record<string, string>) => ({ headers: new Headers(h) });

describe("5.34 quota / limit texts RO EN NL", () => {
  it("keeps the English reason unchanged", () => {
    expect(quotaReasonText("render", "day", { day: 3, month: 5 }, "Explorer", "en"))
      .toBe("Daily AI render limit reached (3/day on Explorer). Resets at 00:00 UTC.");
    expect(quotaReasonText("ai_call", "month", { day: 3, month: 5 }, "Explorer", "en"))
      .toBe("Monthly AI assistant limit reached (5/month on Explorer). Upgrade for more.");
  });

  it("has RO and NL texts", () => {
    expect(quotaReasonText("render", "day", { day: 3, month: 5 }, "Explorer", "ro")).toMatch(/Limita zilnică de randări AI.*3\/zi pe Explorer/);
    expect(quotaReasonText("render", "month", { day: 3, month: 5 }, "Explorer", "nl")).toMatch(/Maandlimiet.*5\/maand/);
    expect(projectLimitText(2, "Explorer", "ro")).toMatch(/Ai 2 proiecte active/);
    expect(RENDER_HTTP_ERRORS[429].nl).toMatch(/Renderlimiet/);
  });

  it("picks the request language: cookie, then host, then Accept-Language", () => {
    expect(requestLocale(req({ cookie: "a=1; modulca-locale=nl", "accept-language": "ro" }))).toBe("nl");
    expect(requestLocale(req({ host: "modulca.ro" }))).toBe("ro");
    expect(requestLocale(req({ "accept-language": "ro-RO,ro;q=0.9,en;q=0.8" }))).toBe("ro");
    expect(requestLocale(req({ "accept-language": "de-DE" }))).toBe("en");
    expect(requestLocale(req({}))).toBe("ro"); // no language named: see UNSTATED_LOCALE
  });

  it("the 429 response carries the reason in the request language", async () => {
    const result: QuotaResult = {
      allowed: false, kind: "render", limits: { day: 3, month: 5 }, used: { day: 3, month: 3 },
      exceeded: "day", reason: "Daily AI render limit reached (3/day on Explorer). Resets at 00:00 UTC.",
      tierLabel: "Explorer", source: "memory",
    };
    const ro = await quotaExceededResponse(result, req({ cookie: "modulca-locale=ro" })).json();
    expect(ro.error).toMatch(/^Limita zilnică/);
    expect(ro.code).toBe("QUOTA_EXCEEDED");
    const plain = await quotaExceededResponse(result).json();
    expect(plain.error).toBe(result.reason);
  });

  it("client fallback without a body follows the UI language", async () => {
    const r = await readApiError(new Response("x", { status: 429 }), "ro");
    expect(r.message).toBe(RENDER_HTTP_ERRORS[429].ro);
  });
});
