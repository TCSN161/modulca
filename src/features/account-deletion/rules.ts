/**
 * Account deletion rules: who may be erased after the 30-day grace period. Pure, no I/O.
 *
 * The request date lives in two places: `profiles.deleted_at` (the owner can edit their own row) and
 * `app_metadata.deletion_requested_at` (only the server can write it). Both must be older than the
 * grace period, so a value changed from the browser can stop a deletion but never bring it forward.
 */

export const GRACE_DAYS = 30;
/** Long enough to be permanent; lifted by hand when an account is restored. */
export const BAN_DURATION = "876000h";
export const MARKER = "deletion_requested_at";

/** Real deletion is off unless the server variable is exactly "1". */
export const isPurgeEnabled = (env: Record<string, string | undefined> = process.env) => env.ACCOUNT_PURGE_ENABLED === "1";

export interface DeletionFacts {
  deletedAt: string | null;
  /** app_metadata[MARKER]; missing for requests made before this feature. */
  requestedAt: string | null;
  bannedUntil: string | null;
  lastSignInAt: string | null;
}

export type ReviewReason =
  | "old_request" | "not_blocked" | "signed_in_after_request"
  | "subscription_active" | "subscription_unknown" | "lookup_failed";

export type Verdict =
  | { state: "none" }
  | { state: "waiting"; dueAt: string }
  | { state: "review"; reason: ReviewReason }
  | { state: "due" };

export function classify(f: DeletionFacts, now: Date): Verdict {
  if (!f.deletedAt) return { state: "none" };
  if (!f.requestedAt) return { state: "review", reason: "old_request" };
  const deleted = Date.parse(f.deletedAt);
  const requested = Date.parse(f.requestedAt);
  if (!Number.isFinite(deleted) || !Number.isFinite(requested)) return { state: "review", reason: "lookup_failed" };
  if (f.lastSignInAt && Date.parse(f.lastSignInAt) > requested) return { state: "review", reason: "signed_in_after_request" };
  if (!f.bannedUntil || !(Date.parse(f.bannedUntil) > now.getTime())) return { state: "review", reason: "not_blocked" };
  const due = Math.max(deleted, requested) + GRACE_DAYS * 86_400_000;
  return due <= now.getTime() ? { state: "due" } : { state: "waiting", dueAt: new Date(due).toISOString() };
}

/** Stripe statuses that can no longer charge anyone. */
const ENDED = new Set(["canceled", "incomplete_expired"]);
export const canStillCharge = (status: string) => !ENDED.has(status);
