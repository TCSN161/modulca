/**
 * How long we keep things nobody uses any more (Costin, 31 Dec 2026). SERVER ONLY.
 *
 *   AI log (typed descriptions) and the shared picture cache: 90 days.
 *   Projects in the trash, with their pictures: 30 days.
 *
 * Called daily by /api/cron/billing-daily. Without RETENTION_PURGE_ENABLED=1 it only counts.
 *
 * Never touched here: projects of an account waiting for deletion (features/account-deletion decides),
 * projects with an ordered package, and projects whose pictures are still used by a copy: duplicating
 * a project copies the links to the pictures, not the files.
 */
import * as Sentry from "@sentry/nextjs";
import { listFiles, removeFiles } from "@/features/account-deletion/purge";
import { PROJECT_RENDERS_BUCKET, projectRenderPrefix } from "@/features/design/renderStorage";

export const AI_LOG_DAYS = 90;
export const TRASH_DAYS = 30;
const CACHE_BUCKET = "renders";
/** Per run: the daily function has 60 seconds for all its jobs. */
const MAX_CACHE = 200;
const MAX_PROJECTS = 25;

/** Real deletion is off unless the server variable is exactly "1". */
export const isRetentionEnabled = (env: Record<string, string | undefined> = process.env) => env.RETENTION_PURGE_ENABLED === "1";

export interface RetentionReport {
  mode: "report-only" | "delete";
  /** Everything past its term; `deleted` is what this run removed. */
  aiLog: { due: number; deleted: number; error?: string };
  pictureCache: { due: number; deleted: number; error?: string };
  trash: { due: number; deleted: number; kept: { ordered: number; usedByCopy: number; accountClosing: number }; error?: string };
}

// The generated Supabase types do not know the newer tables (same as the other cron code).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = any;

const daysAgo = (now: Date, days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();

function check(step: string, error: { message?: string } | null | undefined) {
  if (error) throw new Error(`${step}: ${error.message ?? "unknown error"}`);
}

/** One failed part must not stop the others. */
async function guarded(part: { error?: string }, work: () => Promise<void>) {
  try {
    await work();
  } catch (err) {
    part.error = err instanceof Error ? err.message : String(err);
    Sentry.captureException(err, { tags: { source: "retention" } });
  }
}

export async function runRetention(sb: Db, opts: { now: Date; execute: boolean }): Promise<RetentionReport> {
  const { now, execute } = opts;
  const report: RetentionReport = {
    mode: execute ? "delete" : "report-only",
    aiLog: { due: 0, deleted: 0 },
    pictureCache: { due: 0, deleted: 0 },
    trash: { due: 0, deleted: 0, kept: { ordered: 0, usedByCopy: 0, accountClosing: 0 } },
  };
  const logCut = daysAgo(now, AI_LOG_DAYS);
  const trashCut = daysAgo(now, TRASH_DAYS);

  await guarded(report.aiLog, async () => {
    const { count, error } = await sb.from("render_logs").select("id", { count: "exact", head: true }).lt("created_at", logCut);
    check("count AI log", error);
    report.aiLog.due = count ?? 0;
    if (!execute || !count) return;
    check("delete AI log", (await sb.from("render_logs").delete().lt("created_at", logCut)).error);
    report.aiLog.deleted = count;
  });

  await guarded(report.pictureCache, async () => {
    const { data, count, error } = await sb.from("render_cache").select("id, storage_path", { count: "exact" })
      .lt("created_at", logCut).order("created_at", { ascending: true }).limit(MAX_CACHE);
    check("read picture cache", error);
    const rows = (data ?? []) as { id: string; storage_path: string }[];
    report.pictureCache.due = count ?? rows.length;
    if (!execute || rows.length === 0) return;
    await removeFiles(sb, CACHE_BUCKET, rows.map((r) => r.storage_path));
    check("delete picture cache", (await sb.from("render_cache").delete().in("id", rows.map((r) => r.id))).error);
    report.pictureCache.deleted = rows.length;
  });

  await guarded(report.trash, async () => {
    const { data, count, error } = await sb.from("projects").select("id, user_id, deleted_at", { count: "exact" })
      .lt("deleted_at", trashCut).order("deleted_at", { ascending: true }).limit(500);
    check("read trash", error);
    const rows = (data ?? []) as { id: string; user_id: string; deleted_at: string }[];
    report.trash.due = count ?? rows.length;

    for (const row of rows) {
      if (report.trash.deleted >= MAX_PROJECTS) break;
      // One project that fails must not block the ones after it, every day again.
      await guarded(report.trash, async () => {
        const reason = await keepReason(sb, row);
        if (reason) {
          report.trash.kept[reason]++;
          return;
        }
        if (!execute) return;
        const files = await listFiles(sb, PROJECT_RENDERS_BUCKET, folderOf(row));
        // Restored while this run was working? Read the row again right before the point of no return.
        const again = await sb.from("projects").select("deleted_at").eq("id", row.id).maybeSingle();
        check("read again", again.error);
        if (again.data?.deleted_at !== row.deleted_at) return;
        await removeFiles(sb, PROJECT_RENDERS_BUCKET, files);
        check("delete project", (await sb.from("projects").delete().eq("id", row.id)).error);
        report.trash.deleted++;
      });
    }
  });
  return report;
}

const folderOf = (row: { id: string; user_id: string }) => projectRenderPrefix(row.user_id, row.id).slice(0, -1);

async function keepReason(sb: Db, row: { id: string; user_id: string; deleted_at: string }): Promise<keyof RetentionReport["trash"]["kept"] | null> {
  const owner = await sb.from("profiles").select("deleted_at").eq("id", row.user_id).maybeSingle();
  check("read owner", owner.error);
  if (!owner.data || owner.data.deleted_at) return "accountClosing";

  const orders = await sb.from("package_orders").select("id").eq("project_id", row.id).limit(1);
  check("read orders", orders.error);
  if ((orders.data ?? []).length > 0) return "ordered";

  const others = await sb.from("projects").select("id, data").eq("user_id", row.user_id).neq("id", row.id);
  check("read copies", others.error);
  const folder = `${folderOf(row)}/`;
  return ((others.data ?? []) as { data: unknown }[]).some((o) => JSON.stringify(o.data ?? null).includes(folder)) ? "usedByCopy" : null;
}
