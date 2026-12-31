/**
 * Erases accounts whose 30-day grace period ended: files first, then the account. SERVER ONLY.
 *
 * Called daily by /api/cron/billing-daily. Without ACCOUNT_PURGE_ENABLED=1 it only reports.
 *
 * Why files first: Storage is not covered by the database cascade, and once the account is gone nothing
 * points to its folder any more. Any failed step leaves the account in place for the next run.
 *
 * Kept on purpose: package_orders, package_billing and package_invoices (accounting; the database
 * clears their user_id) and everything held by Stripe.
 */
import * as Sentry from "@sentry/nextjs";
import type Stripe from "stripe";
import { maskEmail } from "@/features/beta/promoExpiry";
import { isBucketMissingError, PROJECT_RENDERS_BUCKET } from "@/features/design/renderStorage";
import { canStillCharge, classify, MARKER, type ReviewReason } from "./rules";

const GALLERY_BUCKET = "renders-public";
/** Accounts looked at / erased per run: the daily function has 60 seconds for all its jobs. */
const MAX_LOOKED_AT = 200;
const MAX_ERASED = 10;
const PAGE = 100;

export type SubscriptionLister = Pick<Stripe, "subscriptions">;

export interface PurgeEntry {
  /** Short id + masked address: enough to recognise the account, not to contact the person. */
  id: string;
  email: string;
  requestedAt: string | null;
  state: "waiting" | "review" | "due" | "erased" | "failed";
  reason?: ReviewReason;
  dueAt?: string;
  /** Only for due / erased accounts. */
  files?: number;
  galleryRenders?: number;
  error?: string;
}

export interface PurgeReport {
  mode: "report-only" | "delete";
  accounts: PurgeEntry[];
  /** More requests exist than one run looks at. */
  truncated: boolean;
  skipped?: string;
}

interface ProfileRow { id: string; email: string | null; deleted_at: string | null; stripe_customer_id: string | null }

// The generated Supabase types do not know the newer tables (same as the other cron code).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = any;

function check(step: string, error: { message?: string } | null | undefined) {
  if (error) throw new Error(`${step}: ${error.message ?? "unknown error"}`);
}

/** Every file under `folder`, sub-folders included. */
export async function listFiles(sb: Db, bucket: string, folder: string): Promise<string[]> {
  const out: string[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const { data, error } = await sb.storage.from(bucket).list(folder, { limit: PAGE, offset });
    if (error) {
      if (isBucketMissingError(error)) return out;
      check("list files", error);
    }
    const rows = (data ?? []) as { name: string; id: string | null }[];
    for (const row of rows) {
      const path = `${folder}/${row.name}`;
      if (row.id === null) out.push(...(await listFiles(sb, bucket, path)));
      else out.push(path);
    }
    if (rows.length < PAGE) return out;
  }
}

export async function removeFiles(sb: Db, bucket: string, paths: string[]) {
  for (let i = 0; i < paths.length; i += PAGE) {
    const { error } = await sb.storage.from(bucket).remove(paths.slice(i, i + PAGE));
    check("remove files", error);
  }
}

async function chargeRisk(stripe: SubscriptionLister | null, customer: string | null): Promise<ReviewReason | null> {
  if (!customer) return null;
  if (!stripe) return "subscription_unknown";
  try {
    const subs = await stripe.subscriptions.list({ customer, status: "all", limit: 100 });
    return subs.data.some((s) => canStillCharge(s.status)) ? "subscription_active" : null;
  } catch {
    return "subscription_unknown";
  }
}

async function gallerySlugs(sb: Db, userId: string): Promise<string[]> {
  const { data, error } = await sb.from("public_renders").select("slug").eq("user_id", userId);
  check("read gallery", error);
  return ((data ?? []) as { slug: string }[]).map((r) => r.slug);
}

async function erase(sb: Db, userId: string, files: string[], slugs: string[]) {
  await removeFiles(sb, PROJECT_RENDERS_BUCKET, files);
  await removeFiles(sb, GALLERY_BUCKET, slugs.flatMap((s) => [`${s}/full.webp`, `${s}/thumb.webp`]));
  // These rows would survive the account with an empty user_id: the picture's page and the typed prompts.
  check("delete gallery rows", (await sb.from("public_renders").delete().eq("user_id", userId)).error);
  check("delete render logs", (await sb.from("render_logs").delete().eq("user_id", userId)).error);
  check("delete account", (await sb.auth.admin.deleteUser(userId)).error);
}

export async function runAccountPurge(
  sb: Db,
  opts: { now: Date; execute: boolean; stripe: SubscriptionLister | null },
): Promise<PurgeReport> {
  const report: PurgeReport = { mode: opts.execute ? "delete" : "report-only", accounts: [], truncated: false };
  const { data, error } = await sb
    .from("profiles")
    .select("id, email, deleted_at, stripe_customer_id")
    .not("deleted_at", "is", null)
    .order("deleted_at", { ascending: true })
    .limit(MAX_LOOKED_AT + 1);
  if (error) return { ...report, skipped: error.message };

  const rows = (data ?? []) as ProfileRow[];
  report.truncated = rows.length > MAX_LOOKED_AT;
  let erased = 0;

  for (const row of rows.slice(0, MAX_LOOKED_AT)) {
    const entry: PurgeEntry = {
      id: row.id.slice(0, 8), email: maskEmail(row.email ?? ""), requestedAt: row.deleted_at, state: "review",
    };
    report.accounts.push(entry);

    const found = await sb.auth.admin.getUserById(row.id);
    const user = found.data?.user;
    if (found.error || !user) {
      entry.reason = "lookup_failed";
      continue;
    }
    const verdict = classify({
      deletedAt: row.deleted_at,
      requestedAt: (user.app_metadata?.[MARKER] as string | undefined) ?? null,
      bannedUntil: user.banned_until ?? null,
      lastSignInAt: user.last_sign_in_at ?? null,
    }, opts.now);
    if (verdict.state === "waiting") {
      entry.state = "waiting";
      entry.dueAt = verdict.dueAt;
      continue;
    }
    if (verdict.state !== "due") {
      entry.reason = verdict.state === "review" ? verdict.reason : "lookup_failed";
      continue;
    }
    const risk = await chargeRisk(opts.stripe, row.stripe_customer_id);
    if (risk) {
      entry.reason = risk;
      continue;
    }

    entry.state = "due";
    try {
      const files = await listFiles(sb, PROJECT_RENDERS_BUCKET, row.id);
      const slugs = await gallerySlugs(sb, row.id);
      entry.files = files.length;
      entry.galleryRenders = slugs.length;
      if (!opts.execute || erased >= MAX_ERASED) continue;

      // Restored while this run was working? Read the row again right before the point of no return.
      const again = await sb.from("profiles").select("deleted_at").eq("id", row.id).maybeSingle();
      check("read again", again.error);
      if (again.data?.deleted_at !== row.deleted_at) {
        entry.state = "review";
        entry.reason = "lookup_failed";
        continue;
      }
      await erase(sb, row.id, files, slugs);
      entry.state = "erased";
      erased++;
    } catch (err) {
      entry.state = "failed";
      entry.error = err instanceof Error ? err.message : String(err);
      Sentry.captureException(err, { tags: { source: "account-purge" } });
    }
  }
  return report;
}

/** Numbers only, for the server log. */
export function countStates(report: PurgeReport): Record<string, number> {
  const out: Record<string, number> = {};
  for (const a of report.accounts) out[a.state] = (out[a.state] ?? 0) + 1;
  return out;
}
