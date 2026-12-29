import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/shared/server/admin";
import { getBudgetSummary } from "../engines/creditManager";

export const dynamic = "force-dynamic";

/**
 * GET /api/ai-render/budget
 *
 * Returns current credit/budget status for all engines.
 * Used by admin dashboard to monitor spending and remaining credits. Admins only (Bearer).
 */
export async function GET(req: NextRequest) {
  try {
    if (!(await isAdminRequest(req))) {
      return NextResponse.json({ error: "Admin account required" }, { status: 403, headers: { "Cache-Control": "no-store" } });
    }
    const summary = getBudgetSummary();
    return NextResponse.json(summary);
  } catch (error) {
    console.error("[api/ai-render/budget] GET error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve budget summary" },
      { status: 500 },
    );
  }
}
