import { NextRequest, NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { getAuthenticatedUser } from "@/shared/lib/api-auth";
import { getSupabaseServer } from "@/shared/lib/supabase-server";
import { isPlanLimitsEnforced } from "@/features/plan-limits/locks";
import { loadProfile, loadProjects, syncPlanLimits } from "@/features/plan-limits/server";
import { buildPlanProjectsResponse } from "@/features/plan-limits/api";

export const dynamic = "force-dynamic";

/**
 * GET /api/plan/projects — 4.07 (non-destructive downgrade). Auth: Bearer.
 * The caller's live projects with `locked`, `chosen`, `lockedOnExplorer` (preview), plus limits, active/locked
 * counts, `canCreate` and the 30-day swap state. With PLAN_LIMITS_ENFORCE=1 it first syncs the locks with the
 * effective plan (lazy, idempotent), so a promo / bonus end is applied the next time the user opens the list.
 * Contract: src/features/plan-limits/api.ts (PlanProjectsResponse).
 */
export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req);
  if (!user) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const sb = getSupabaseServer();
  if (!sb) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

  try {
    const enforced = isPlanLimitsEnforced();
    if (enforced) await syncPlanLimits(sb, user.id);
    const [profile, projects] = await Promise.all([loadProfile(sb, user.id), loadProjects(sb, user.id)]);
    const body = buildPlanProjectsResponse({ profile, rows: projects.rows, enforced, schemaReady: projects.schemaReady });
    return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    Sentry.captureException(e, { tags: { source: "plan-projects" } });
    return NextResponse.json({ error: "Could not load projects" }, { status: 500 });
  }
}
