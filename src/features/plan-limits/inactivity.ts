/**
 * Inactive accounts (decision 5): deletion after 24 months without activity, warnings at 90/30/7 days before.
 * 4.07 ships ONLY the classification + a dry-run report. Nothing here sends email or deletes data; a later
 * session adds sending (Costin approves the texts) and deletion (incl. Storage objects, the 5.11 gap).
 */

export const INACTIVITY_MONTHS = 24;
export const WARNING_DAYS = [90, 30, 7] as const;
const DAY_MS = 86_400_000;

export type InactivityStage = "warn_90d" | "warn_30d" | "warn_7d" | "deletion_due" | "active";

/** Deletion date for an account last active at `lastActive`. */
export function deletionDate(lastActive: string | Date): Date {
  const d = new Date(lastActive);
  d.setUTCMonth(d.getUTCMonth() + INACTIVITY_MONTHS);
  return d;
}

export function inactivityStage(lastActive: string | Date, now: Date = new Date()): InactivityStage {
  const left = (deletionDate(lastActive).getTime() - now.getTime()) / DAY_MS;
  if (left <= 0) return "deletion_due";
  if (left <= 7) return "warn_7d";
  if (left <= 30) return "warn_30d";
  if (left <= 90) return "warn_90d";
  return "active";
}

/** Cut-off for the candidate query: accounts whose last activity is before this are within 90 days of deletion. */
export function candidateCutoff(now: Date = new Date()): Date {
  const d = new Date(now.getTime() + WARNING_DAYS[0] * DAY_MS);
  d.setUTCMonth(d.getUTCMonth() - INACTIVITY_MONTHS);
  return d;
}
