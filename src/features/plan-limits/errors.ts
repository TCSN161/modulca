/**
 * Server refusals of the plan limits → one of the three approved messages (5.15).
 *
 * Sources: Postgres hints of migration 017 (`project_locked`, `project_limit`) and HTTP 423 from /api/ai-render.
 * With PLAN_LIMITS_ENFORCE off nothing is locked and no limit is stored, so the server never sends these and the
 * mapping returns null.
 */

export type PlanBlock = "saveBlocked" | "renderBlocked" | "createBlocked";

/** Keys under the `plan` namespace. */
export const PLAN_BLOCK_MESSAGE_KEY: Record<PlanBlock, string> = {
  saveBlocked: "locked.saveBlocked",
  renderBlocked: "locked.renderBlocked",
  createBlocked: "limit.createBlocked",
};

export function planBlockFromSaveError(
  error: { hint?: string | null; message?: string | null } | null | undefined,
): PlanBlock | null {
  if (!error) return null;
  const is = (code: string) => error.hint === code || !!error.message?.startsWith(`${code}:`);
  if (is("project_locked")) return "saveBlocked";
  if (is("project_limit")) return "createBlocked";
  return null;
}

export function planBlockFromRender(status: number, code?: string): PlanBlock | null {
  return status === 423 || code === "project_locked" ? "renderBlocked" : null;
}
