import { NextResponse, type NextRequest } from "next/server";
import { allowRequest, fail, readBody } from "@/features/leads/server";
import { withdrawalSchema } from "@/features/withdrawal/schema";
import { receiveWithdrawal } from "@/features/withdrawal/server";
import { getAuthenticatedUserId } from "@/shared/lib/api-auth";

export const dynamic = "force-dynamic";

/**
 * POST /api/withdrawal: online statement of withdrawal (OUG 34/2014 art. 11^1). Public, no account needed.
 * Records and emails it. Does not refund, cancel or call Stripe.
 * Guards: same origin, 20 KB, honeypot, 5 / 10 min and 20 / day per hashed IP.
 * 200 { ok, reference, receivedAt, acknowledged } · 400 invalid · 429 rate_limited · 503 unavailable.
 */
export async function POST(req: NextRequest) {
  const now = new Date(); // the moment the consumer pressed the button counts, not the end of the emails
  const read = await readBody(req);
  if ("error" in read) return read.error;
  const parsed = withdrawalSchema.safeParse(read.body);
  if (!parsed.success) return fail("invalid", 400);
  // Unlike the lead forms, no pretended success: a browser may autofill the hidden field of a real person.
  if (parsed.data.website) return fail("unavailable", 400);
  if (!(await allowRequest(req, "withdrawal"))) return fail("rate_limited", 429);
  const userId = await getAuthenticatedUserId(req).catch(() => null);
  const result = await receiveWithdrawal(parsed.data, userId, now);
  return result
    ? NextResponse.json({ ok: true, ...result }, { headers: { "Cache-Control": "no-store" } })
    : fail("unavailable", 503);
}
