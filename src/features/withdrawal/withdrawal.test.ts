// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/** sendEmail is mocked: these tests never send a real email. */
type Mail = { to: string; subject: string; html: string; replyTo?: string };
const h = vi.hoisted(() => ({
  mails: [] as { to: string; subject: string; html: string; replyTo?: string }[],
  failTo: [] as string[],
  hasDb: false,
  tableMissing: false,
  inserted: [] as Record<string, unknown>[],
  updated: [] as Record<string, unknown>[],
  tables: new Set<string>(),
}));

vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
vi.mock("@/shared/lib/api-auth", () => ({ getAuthenticatedUserId: vi.fn(async () => null) }));
vi.mock("@/shared/lib/email", () => ({
  sendEmail: vi.fn(async (m: Mail) => {
    if (h.failTo.includes(m.to)) return { success: false };
    h.mails.push(m);
    return { success: true };
  }),
}));
vi.mock("@/shared/lib/supabase-server", () => ({
  getSupabaseServer: () =>
    h.hasDb
      ? {
          from: (table: string) => {
            h.tables.add(table);
            return {
              insert: async (row: Record<string, unknown>) => {
                if (h.tableMissing) return { error: { code: "PGRST205" } };
                h.inserted.push(row);
                return { error: null };
              },
              update: (row: Record<string, unknown>) => ({ eq: async () => { h.updated.push(row); return { error: null }; } }),
              delete: () => ({ lt: async () => ({ error: null }) }),
            };
          },
          rpc: async () => ({ data: null, error: { code: "23514" } }),
        }
      : null,
}));

import { POST } from "@/app/api/withdrawal/route";
import { POST as postLead } from "@/app/api/leads/route";
import { __resetLeadLimits } from "@/features/leads/server";
import { LOCALES } from "@/i18n/config";
import { acknowledgementEmail } from "./emails";
import { formatMoment } from "./format";
import { receiveWithdrawal } from "./server";
import { ACK_EMAIL, WITHDRAWAL_UI } from "./i18n";
import { withdrawalSchema } from "./schema";

const TEAM = "contact@modulca.eu";
const valid = { locale: "ro", name: "Ana Test", email: "Ana@Example.com ", contract: "package", details: "Factura MCA 12\ndin 3 ianuarie" };
const post = (body: unknown, headers: Record<string, string> = {}) =>
  POST(new NextRequest("http://localhost/api/withdrawal", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.7", ...headers },
  }));
const to = (addr: string) => h.mails.filter((m) => m.to === addr);

beforeEach(() => {
  Object.assign(h, { mails: [], failTo: [], hasDb: false, tableMissing: false, inserted: [], updated: [], tables: new Set() });
  __resetLeadLimits();
});

describe("POST /api/withdrawal", () => {
  it("records the statement, tells the team and acknowledges it with content, date and time", async () => {
    h.hasDb = true;
    const res = await post(valid);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ ok: true, acknowledged: true });
    expect(body.reference).toMatch(/^RET-\d{8}-[0-9A-F]{6}$/);

    expect(h.inserted[0]).toMatchObject({ reference: body.reference, received_at: body.receivedAt, email: "ana@example.com", contract: "package" });
    expect(h.updated[0]).toHaveProperty("acknowledged_at");
    expect([...h.tables]).toEqual(["withdrawal_requests"]); // no orders, profiles or subscriptions touched

    const [ack] = to("ana@example.com");
    for (const part of ["Ana Test", "Pachet de documentație", "Factura MCA 12\ndin 3 ianuarie", body.reference, formatMoment(body.receivedAt, "ro")]) {
      expect(ack.html).toContain(part);
    }
    const [team] = to(TEAM);
    expect(team.replyTo).toBe("ana@example.com");
    expect(team.subject).toMatch(/^\[Retragere\]/);
    expect(team.subject).not.toContain("Ana");
    expect(team.html).toContain("Nimic nu s-a anulat și nu s-a rambursat automat");
  });

  it("works without the table (migration 023 not applied): by email only", async () => {
    h.hasDb = true;
    h.tableMissing = true;
    expect((await post(valid)).status).toBe(200);
    expect(to(TEAM)[0].html).toContain("singura copie");
    expect(to("ana@example.com")).toHaveLength(1);
  });

  it("just after midnight the reference carries the Romanian day, like the date shown", async () => {
    const r = await receiveWithdrawal(withdrawalSchema.parse(valid), null, new Date("2026-12-23T22:20:06.000Z"));
    expect(r?.reference).toMatch(/^RET-20261224-/);
  });

  it("neither stored nor emailed: 503 and no acknowledgement", async () => {
    h.failTo = [TEAM];
    const res = await post(valid);
    expect(res.status).toBe(503);
    expect(h.mails).toHaveLength(0);
  });

  it("acknowledgement fails: says so and asks the team to send it by hand", async () => {
    h.hasDb = true;
    h.failTo = ["ana@example.com"];
    expect(await (await post(valid)).json()).toMatchObject({ ok: true, acknowledged: false });
    expect(h.updated).toHaveLength(0);
    expect(to(TEAM).map((m) => m.subject).join()).toContain("trimite-o manual");
  });

  it("rejects missing or wrong fields, and other sites", async () => {
    for (const bad of [{ name: " " }, { email: "nope" }, { contract: "" }, { contract: "other", details: " " }, { details: "x".repeat(1001) }]) {
      expect((await post({ ...valid, ...bad })).status, JSON.stringify(bad)).toBe(400);
    }
    expect((await post(valid, { origin: "https://evil.example" })).status).toBe(403);
    expect(h.mails).toHaveLength(0);
  });

  it("a filled honeypot is refused openly, never answered with a false confirmation", async () => {
    const res = await post({ ...valid, website: "x" });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, code: "unavailable" });
    expect(h.mails).toHaveLength(0);
  });

  it("limits one visitor to 5 in 10 minutes, apart from the contact form", async () => {
    const lead = { kind: "contact", locale: "ro", name: "Ana", email: "ana@example.com", topic: "annex", message: "x" };
    for (let i = 0; i < 5; i++) {
      await postLead(new NextRequest("http://localhost/api/leads", { method: "POST", body: JSON.stringify(lead), headers: { "x-forwarded-for": "203.0.113.7" } }));
    }
    for (let i = 0; i < 5; i++) expect((await post(valid)).status).toBe(200);
    expect((await post(valid)).status).toBe(429);
  });
});

describe("acknowledgement email", () => {
  const receipt = { reference: "RET-20270115-ABCDEF", receivedAt: "2027-01-15T22:30:05.000Z" };

  it("escapes what the visitor typed and leaves no clickable link", () => {
    const { html } = acknowledgementEmail(withdrawalSchema.parse({ ...valid, name: "<b>x</b>", details: "https://evil.example/a" }), receipt);
    expect(html).not.toContain("<b>x</b>");
    expect(html).not.toContain("https://evil.example");
  });

  it("shows Romanian time with its offset, in each language", () => {
    for (const l of LOCALES) {
      const { subject, html } = acknowledgementEmail(withdrawalSchema.parse({ ...valid, locale: l }), receipt);
      expect(subject).toContain(ACK_EMAIL.subject[l]);
      expect(html).toContain(WITHDRAWAL_UI.kinds.package[l]);
      expect(html).toMatch(/16 (ianuarie|January|januari) 2027/);
      expect(html).toContain("00:30:05 GMT+2");
    }
  });
});

describe("texts", () => {
  it("uses the labels of the law", () => {
    expect(WITHDRAWAL_UI.link.ro).toBe("Retrageți-vă din contract aici");
    expect(WITHDRAWAL_UI.confirm.ro).toBe("Confirmați retragerea");
    expect(WITHDRAWAL_UI.confirm.en).toBe("Confirm withdrawal");
    expect(WITHDRAWAL_UI.confirm.nl).toBe("Herroeping bevestigen");
  });

  it("exist in RO, EN and NL", () => {
    const { kinds, ...rest } = WITHDRAWAL_UI;
    for (const group of [rest, kinds, ACK_EMAIL]) {
      for (const [k, t] of Object.entries(group)) for (const l of LOCALES) expect(t[l]?.trim(), `${k}.${l}`).toBeTruthy();
    }
  });
});
