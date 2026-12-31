/** Call to the withdrawal API. Never throws: the form only needs the outcome. */
import { authHeaders } from "@/shared/lib/authHeaders";
import type { WithdrawalInput } from "./schema";

export type WithdrawalOutcome =
  | { status: "ok"; reference: string; receivedAt: string; acknowledged: boolean }
  | { status: "invalid" | "rate_limited" | "unavailable" };

export async function sendWithdrawal(w: WithdrawalInput): Promise<WithdrawalOutcome> {
  try {
    const res = await fetch("/api/withdrawal", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(await authHeaders()) },
      body: JSON.stringify(w),
    });
    const r = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string; reference?: string; receivedAt?: string; acknowledged?: boolean };
    if (res.ok && r.ok && r.reference && r.receivedAt) {
      return { status: "ok", reference: r.reference, receivedAt: r.receivedAt, acknowledged: r.acknowledged === true };
    }
    return { status: r.code === "invalid" || r.code === "rate_limited" ? r.code : "unavailable" };
  } catch {
    return { status: "unavailable" };
  }
}
