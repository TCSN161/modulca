/**
 * BUG-B2-04 — beta promo expiry emails (Chat 4, session 4.06). Pure rules, no I/O.
 *
 * Invited free users get Premium for 3 months from `profiles.beta_invited_at` (see getBetaPromoDaysLeft).
 * The daily cron `/api/cron/promo-expiry` picks who gets:
 *   - "7d": 1..7 days left (first daily run inside the last week),
 *   - "0d": the promo ended less than ZERO_DAY_GRACE_DAYS ago (so one missed cron run still sends,
 *           but users whose promo ended long before this feature shipped are never emailed).
 * Each (user, kind) is sent once: markers in `promo_expiry_emails` (migration 016).
 * A user who upgraded (tier ≠ free) gets nothing.
 */

export type PromoEmailKind = "7d" | "0d";
export type PromoLocale = "ro" | "en" | "nl";

export const PROMO_MONTHS = 3;
export const WARN_DAYS = 7;
export const ZERO_DAY_GRACE_DAYS = 3;
/** Resend free plan = 100 emails/day; keep headroom for other mail. */
export const MAX_EMAILS_PER_RUN = 80;

const DAY_MS = 86_400_000;

export interface PromoProfileRow {
  id: string;
  email: string | null;
  display_name?: string | null;
  tier: string | null;
  beta_invited_at: string | null;
  /** Optional, used if a locale column ever exists on profiles. */
  locale?: string | null;
}

export interface PromoEmailCandidate {
  userId: string;
  email: string;
  displayName: string | null;
  kind: PromoEmailKind;
  /** null = unknown → the email carries RO + EN + NL. */
  locale: PromoLocale | null;
  invitedAt: string;
  expiresAt: string;
  daysLeft: number;
}

/** Same arithmetic as getBetaPromoDaysLeft (features/auth/types): anchor + 3 calendar months. */
export function promoExpiresAt(invitedAt: string | Date): Date | null {
  const start = new Date(invitedAt);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start);
  end.setMonth(end.getMonth() + PROMO_MONTHS);
  return end;
}

export function normalizeLocale(raw: string | null | undefined): PromoLocale | null {
  const l = (raw ?? "").trim().toLowerCase().slice(0, 2);
  return l === "ro" || l === "en" || l === "nl" ? l : null;
}

/** Which email (if any) this user is due today, ignoring markers. */
export function dueKind(row: PromoProfileRow, now: Date): { kind: PromoEmailKind; daysLeft: number; expiresAt: Date } | null {
  if (row.tier !== "free" || !row.beta_invited_at) return null;
  const expiresAt = promoExpiresAt(row.beta_invited_at);
  if (!expiresAt) return null;
  const diff = expiresAt.getTime() - now.getTime();
  if (diff > 0) {
    const daysLeft = Math.ceil(diff / DAY_MS);
    return daysLeft <= WARN_DAYS ? { kind: "7d", daysLeft, expiresAt } : null;
  }
  return -diff < ZERO_DAY_GRACE_DAYS * DAY_MS ? { kind: "0d", daysLeft: 0, expiresAt } : null;
}

/**
 * Candidates for this run.
 * @param sent set of `${userId}|${kind}` already in promo_expiry_emails.
 */
export function selectPromoEmails(rows: PromoProfileRow[], sent: ReadonlySet<string>, now: Date): PromoEmailCandidate[] {
  const out: PromoEmailCandidate[] = [];
  for (const row of rows) {
    const email = (row.email ?? "").trim();
    if (!email.includes("@")) continue;
    const due = dueKind(row, now);
    if (!due) continue;
    if (sent.has(`${row.id}|${due.kind}`)) continue;
    out.push({
      userId: row.id,
      email,
      displayName: row.display_name ?? null,
      kind: due.kind,
      locale: normalizeLocale(row.locale),
      invitedAt: row.beta_invited_at!,
      expiresAt: due.expiresAt.toISOString(),
      daysLeft: due.daysLeft,
    });
    if (out.length >= MAX_EMAILS_PER_RUN) break;
  }
  return out;
}

/**
 * The `beta_invited_at` range worth loading today (a superset; selectPromoEmails decides exactly).
 * expires = invited + 3 months must be within [now - grace, now + 7d] → invited within that range minus 3 months,
 * plus one day of slack each side for month-length differences.
 */
export function invitedAtWindow(now: Date): { from: string; to: string } {
  const from = new Date(now.getTime() - (ZERO_DAY_GRACE_DAYS + 1) * DAY_MS);
  from.setMonth(from.getMonth() - PROMO_MONTHS);
  const to = new Date(now.getTime() + (WARN_DAYS + 1) * DAY_MS);
  to.setMonth(to.getMonth() - PROMO_MONTHS);
  // Month arithmetic can shift by up to 3 days (31 → 28); widen to be safe.
  return {
    from: new Date(from.getTime() - 3 * DAY_MS).toISOString(),
    to: new Date(to.getTime() + 3 * DAY_MS).toISOString(),
  };
}

/** "a***@example.com" — for logs and the dry-run report (no full emails in logs). */
export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return "***";
  return `${user.slice(0, 1)}***@${domain}`;
}

export type PromoSendMode = "send" | "dry-run";

export interface PromoSendGate {
  envFlag: string | undefined;
  templatesApproved: boolean;
  emailConfigured: boolean;
  markersAvailable: boolean;
}

/** Real sending only when ALL hold; everything else is a dry run. Returns why, for the report. */
export function decideMode(g: PromoSendGate): { mode: PromoSendMode; reason: string } {
  if (g.envFlag !== "1") return { mode: "dry-run", reason: "PROMO_EXPIRY_EMAILS is not 1" };
  if (!g.templatesApproved) return { mode: "dry-run", reason: "templates not approved by Costin (PROMO_EXPIRY_TEMPLATES_APPROVED=false)" };
  if (!g.emailConfigured) return { mode: "dry-run", reason: "RESEND_API_KEY not set" };
  if (!g.markersAvailable) return { mode: "dry-run", reason: "promo_expiry_emails table missing (migration 016 not applied)" };
  return { mode: "send", reason: "all gates open" };
}
