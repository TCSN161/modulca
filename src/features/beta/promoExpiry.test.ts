import { describe, it, expect } from "vitest";
import {
  dueKind,
  selectPromoEmails,
  invitedAtWindow,
  promoExpiresAt,
  decideMode,
  maskEmail,
  normalizeLocale,
  MAX_EMAILS_PER_RUN,
  type PromoProfileRow,
} from "./promoExpiry";
import { renderPromoExpiryEmail, PROMO_EXPIRY_TEMPLATES_APPROVED, PROMO_EXPIRY_TEXTS } from "./promoExpiryEmails";

const NOW = new Date("2026-12-03T08:00:00Z");
const DAY = 86_400_000;

/** A row whose promo expires `daysFromNow` days after NOW. */
function rowExpiring(daysFromNow: number, over: Partial<PromoProfileRow> = {}): PromoProfileRow {
  const exp = new Date(NOW.getTime() + daysFromNow * DAY);
  const invited = new Date(exp);
  invited.setMonth(invited.getMonth() - 3);
  // make sure the 3-month arithmetic lands back on exp (true for these dates)
  return { id: `u${daysFromNow}`, email: `user${daysFromNow}@example.com`, tier: "free", beta_invited_at: invited.toISOString(), ...over };
}

describe("dueKind", () => {
  it("7d window: 1..7 days left", () => {
    expect(dueKind(rowExpiring(7), NOW)?.kind).toBe("7d");
    expect(dueKind(rowExpiring(6.5), NOW)).toMatchObject({ kind: "7d", daysLeft: 7 });
    expect(dueKind(rowExpiring(0.5), NOW)).toMatchObject({ kind: "7d", daysLeft: 1 });
    expect(dueKind(rowExpiring(8), NOW)).toBeNull();
  });
  it("0d: ended less than 3 days ago", () => {
    expect(dueKind(rowExpiring(0), NOW)?.kind).toBe("0d");
    expect(dueKind(rowExpiring(-2.9), NOW)?.kind).toBe("0d");
    expect(dueKind(rowExpiring(-3), NOW)).toBeNull();
    expect(dueKind(rowExpiring(-60), NOW)).toBeNull();
  });
  it("not free / not invited / bad date → nothing", () => {
    expect(dueKind(rowExpiring(3, { tier: "premium" }), NOW)).toBeNull();
    expect(dueKind(rowExpiring(3, { beta_invited_at: null }), NOW)).toBeNull();
    expect(dueKind(rowExpiring(3, { beta_invited_at: "nope" }), NOW)).toBeNull();
  });
  it("expiry matches the promo arithmetic (anchor + 3 months)", () => {
    // local-time setMonth, exactly like getBetaPromoDaysLeft (Vercel runs in UTC)
    const e = new Date("2026-09-03T08:00:00Z");
    e.setMonth(e.getMonth() + 3);
    expect(promoExpiresAt("2026-09-03T08:00:00Z")?.getTime()).toBe(e.getTime());
  });
});

describe("selectPromoEmails", () => {
  it("skips already-sent markers and invalid emails", () => {
    const rows = [rowExpiring(5), rowExpiring(-1), rowExpiring(4, { email: null }), rowExpiring(20)];
    const sent = new Set(["u5|7d"]);
    const out = selectPromoEmails(rows, sent, NOW);
    expect(out.map((c) => `${c.userId}|${c.kind}`)).toEqual(["u-1|0d"]);
  });
  it("a 7d marker does not block the 0d email", () => {
    const out = selectPromoEmails([rowExpiring(-1)], new Set(["u-1|7d"]), NOW);
    expect(out).toHaveLength(1);
    expect(out[0].kind).toBe("0d");
  });
  it("caps the run size", () => {
    const rows = Array.from({ length: 200 }, (_, i) => rowExpiring(3, { id: `x${i}`, email: `x${i}@e.com` }));
    expect(selectPromoEmails(rows, new Set(), NOW)).toHaveLength(MAX_EMAILS_PER_RUN);
  });
  it("locale is used when known", () => {
    expect(selectPromoEmails([rowExpiring(3, { locale: "nl-NL" })], new Set(), NOW)[0].locale).toBe("nl");
    expect(selectPromoEmails([rowExpiring(3)], new Set(), NOW)[0].locale).toBeNull();
  });
});

describe("invitedAtWindow", () => {
  it("contains every due user's invite date", () => {
    const w = invitedAtWindow(NOW);
    for (const d of [7, 3, 0.1, 0, -2.9]) {
      const inv = rowExpiring(d).beta_invited_at!;
      expect(inv >= w.from && inv <= w.to).toBe(true);
    }
  });
});

describe("decideMode — sending is OFF unless every gate is open", () => {
  const open = { envFlag: "1", templatesApproved: true, emailConfigured: true, markersAvailable: true };
  it("all open → send", () => expect(decideMode(open).mode).toBe("send"));
  it("each closed gate → dry run", () => {
    expect(decideMode({ ...open, envFlag: undefined }).mode).toBe("dry-run");
    expect(decideMode({ ...open, envFlag: "true" }).mode).toBe("dry-run");
    expect(decideMode({ ...open, templatesApproved: false }).mode).toBe("dry-run");
    expect(decideMode({ ...open, emailConfigured: false }).mode).toBe("dry-run");
    expect(decideMode({ ...open, markersAvailable: false }).mode).toBe("dry-run");
  });
  it("templates approved by Costin (2026-12-03); sending still needs the env gates", () => {
    expect(PROMO_EXPIRY_TEMPLATES_APPROVED).toBe(true);
  });
});

describe("templates", () => {
  it("RO/EN/NL exist for both kinds", () => {
    for (const k of ["7d", "0d"] as const) for (const l of ["ro", "en", "nl"] as const) expect(PROMO_EXPIRY_TEXTS[k][l].subject.length).toBeGreaterThan(5);
  });
  it("unknown locale → all three languages; name is HTML-escaped", () => {
    const c = selectPromoEmails([rowExpiring(3, { display_name: "<b>Ana</b>" })], new Set(), NOW)[0];
    const { subject, html } = renderPromoExpiryEmail(c);
    expect(subject).toContain(" / ");
    expect(html).toContain("Bună");
    expect(html).toContain("Hi");
    expect(html).toContain("Hallo");
    expect(html).not.toContain("<b>Ana</b>");
    expect(html).toContain("&lt;b&gt;Ana&lt;/b&gt;");
  });
  it("known locale → one language", () => {
    const c = selectPromoEmails([rowExpiring(-1, { locale: "en" })], new Set(), NOW)[0];
    const { subject, html } = renderPromoExpiryEmail(c);
    expect(subject).toBe(PROMO_EXPIRY_TEXTS["0d"].en.subject);
    expect(html).not.toContain("Bună");
  });
  it("7-day email links to choosing active projects (decision 8); the end-day email does not", () => {
    const seven = selectPromoEmails([rowExpiring(3, { locale: "ro" })], new Set(), NOW)[0];
    expect(seven.kind).toBe("7d");
    expect(renderPromoExpiryEmail(seven).html).toContain("/dashboard/active-projects?before=1");
    const end = selectPromoEmails([rowExpiring(-1, { locale: "ro" })], new Set(), NOW)[0];
    expect(end.kind).toBe("0d");
    expect(renderPromoExpiryEmail(end).html).not.toContain("active-projects");
  });
});

describe("helpers", () => {
  it("maskEmail / normalizeLocale", () => {
    expect(maskEmail("costin@example.com")).toBe("c***@example.com");
    expect(maskEmail("bad")).toBe("***");
    expect(normalizeLocale("RO")).toBe("ro");
    expect(normalizeLocale("de")).toBeNull();
  });
});
