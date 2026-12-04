import { describe, expect, it } from "vitest";
import { redactUrl, scrubServerEvent } from "./sentryScrub";

describe("redactUrl", () => {
  it("redacts project ids and token/email query params", () => {
    expect(redactUrl("https://x/project/abc-123/technical?token=s3cret")).toBe(
      "https://x/project/[REDACTED]/technical&token=[REDACTED]",
    );
    expect(redactUrl(undefined)).toBeUndefined();
  });
});

describe("scrubServerEvent", () => {
  it("drops credentials and every header that carries the client IP", () => {
    const event = scrubServerEvent({
      user: { id: "u1", email: "a@b.c", ip_address: "1.2.3.4" },
      request: {
        url: "https://www.modulca.eu/project/p1/render",
        headers: {
          Accept: "text/html",
          Authorization: "Bearer t",
          cookie: "sb=1",
          Forwarded: "for=86.1.2.3;host=x;proto=https",
          "X-Forwarded-For": "86.1.2.3",
          "x-real-ip": "86.1.2.3",
          "x-vercel-forwarded-for": "86.1.2.3",
          "x-vercel-ip-city": "Bucharest",
          "x-vercel-ip-latitude": "44.4",
        },
        cookies: { _vercel_jwt: "jwt" },
        env: { REMOTE_ADDR: "86.1.2.3" },
      },
    });

    expect(event.user).toEqual({ id: "u1" });
    expect(event.request?.url).toBe("https://www.modulca.eu/project/[REDACTED]/render");
    expect(event.request?.headers).toEqual({ Accept: "text/html" });
    expect(event.request?.cookies).toBeUndefined();
    expect(event.request?.env?.REMOTE_ADDR).toBe("[REDACTED]");
    expect(JSON.stringify(event)).not.toContain("86.1.2.3");
  });

  it("leaves events without user/request untouched", () => {
    expect(scrubServerEvent({})).toEqual({});
  });
});
