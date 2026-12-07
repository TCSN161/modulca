import { NextRequest, NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { getAuthenticatedUser } from "@/shared/lib/api-auth";
import { getSupabaseServer } from "@/shared/lib/supabase-server";
import { maxProjectsOf } from "../../stripe/billing";
import { decideChoose, isPlanLimitsEnforced } from "@/features/plan-limits/locks";
import { isMissingSchema, loadProfile, loadProjects } from "@/features/plan-limits/server";
import { buildPlanProjectsResponse } from "@/features/plan-limits/api";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * POST /api/plan/active — 4.07 "choose active projects". Auth: Bearer. Body: { activeIds: string[] } in
 * priority order (first = most important), at most the current plan limit.
 *  - Within the limit: stores the choice (it decides which stay active at a later downgrade). No cooldown.
 *  - Over the limit (PLAN_LIMITS_ENFORCE=1): chosen = active, the rest locked. A swap is allowed once per 30 days
 *    → 429 { code: "cooldown", nextSwapAt }.
 * Errors: 400 empty | too_many | bad_body, 404 unknown_project, 409 migration (017 not applied).
 * Returns the fresh PlanProjectsResponse.
 */
export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser(req);
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const sb = getSupabaseServer();
  if (!sb) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  let ids: string[] = [];
  try {
    const body = (await req.json()) as { activeIds?: unknown };
    if (!Array.isArray(body?.activeIds) || body.activeIds.length > 500) throw new Error("bad");
    ids = body.activeIds.filter((x): x is string => typeof x === "string" && UUID.test(x));
    if (ids.length !== body.activeIds.length) throw new Error("bad");
  } catch {
    return NextResponse.json({ error: "Body must be { activeIds: uuid[] }", code: "bad_body" }, { status: 400 });
  }

  try {
    const [profile, projects] = await Promise.all([loadProfile(sb, user.id), loadProjects(sb, user.id)]);
    if (!projects.schemaReady) {
      return NextResponse.json({ error: "Not available yet", code: "migration" }, { status: 409 });
    }
    const enforced = isPlanLimitsEnforced();
    const max = maxProjectsOf(profile);
    const d = decideChoose({
      projects: projects.rows,
      chosenIds: ids,
      maxProjects: max,
      enforced,
      lastSwapAt: (profile as { last_active_swap_at?: string | null } | null)?.last_active_swap_at ?? null,
    });
    if (!d.ok) {
      return NextResponse.json({ error: d.code, code: d.code, nextSwapAt: d.nextSwapAt ?? null }, { status: d.status });
    }
    const { error } = await sb.rpc("apply_project_locks", {
      p_user: user.id,
      p_lock: d.lock,
      p_unlock: d.unlock,
      p_max: enforced ? max : null,
      p_pick: d.pick,
      p_swap: d.swap,
    } as never);
    if (error) {
      if (isMissingSchema(error)) return NextResponse.json({ error: "Not available yet", code: "migration" }, { status: 409 });
      throw error;
    }
    const [p2, r2] = await Promise.all([loadProfile(sb, user.id), loadProjects(sb, user.id)]);
    return NextResponse.json(
      { ok: true, swapped: d.swap, ...buildPlanProjectsResponse({ profile: p2, rows: r2.rows, enforced, schemaReady: r2.schemaReady }) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    Sentry.captureException(e, { tags: { source: "plan-active" } });
    return NextResponse.json({ error: "Could not save the choice" }, { status: 500 });
  }
}
