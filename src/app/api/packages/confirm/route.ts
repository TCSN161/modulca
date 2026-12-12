import { after, NextRequest, NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { getSalesStripe, loadSaleContext, saleLevel, salesGate } from "@/features/permit-package/sales/server";
import { decideOrderPaid, markOrderPaid } from "@/features/permit-package/sales/orders";
import { invoicePaidOrder } from "@/features/invoicing/hooks";

export const dynamic = "force-dynamic";

/**
 * POST /api/packages/confirm (5.24) — the success page's check.
 * Body: { projectId, sessionId }.
 * Reads the Checkout Session from Stripe; when it is paid and belongs to this
 * project (and user), marks the order paid through the same idempotent path
 * as the webhook (so a late or missing webhook never blocks the download).
 * Returns { paid }.
 */
export async function POST(req: NextRequest) {
  const gate = salesGate();
  if (gate) return NextResponse.json({ error: gate.error, code: gate.code }, { status: gate.status });
  const s = getSalesStripe();
  if (!s.ok) return NextResponse.json({ error: s.error, code: s.code }, { status: s.status });
  try {
    const body = await req.json().catch(() => ({}));
    const sessionId = typeof body.sessionId === "string" && body.sessionId.startsWith("cs_") ? body.sessionId : "";
    if (!sessionId) return NextResponse.json({ error: "Missing sessionId", code: "missing_session" }, { status: 400 });
    const loaded = await loadSaleContext(req, body);
    if (!loaded.ok) return NextResponse.json({ error: loaded.error, code: loaded.code }, { status: loaded.status });
    const { ctx } = loaded;

    const session = await s.stripe.checkout.sessions.retrieve(sessionId);
    const md = session.metadata ?? {};
    const sameProject = md.projectId === ctx.projectId;
    const sameUser = ctx.mode === "demo" ? !md.userId : md.userId === ctx.user?.id;
    // 5.35: a P2 session never unlocks P3 (and back): the session must pay the level this project buys.
    const sameLevel = (md.level ?? "P2") === (await saleLevel(ctx));
    const d = decideOrderPaid(session);
    if (!sameProject || !sameUser || !sameLevel || !d.ok) return NextResponse.json({ paid: false });

    if (ctx.mode === "demo") return NextResponse.json({ paid: true });
    const r = await markOrderPaid(ctx.sb, session);
    if (r === "mismatch") {
      Sentry.captureMessage("Package order paid in Stripe but not matched", {
        level: "warning",
        tags: { source: "packages-confirm" },
        extra: { sessionId, orderId: d.orderId },
      });
    }
    const paid = r === "marked" || r === "already-paid";
    // 4.10: issue the invoice after the answer (never blocks the download). Also on "already-paid":
    // if the webhook's attempt failed, this one repairs it; a done invoice is never issued twice.
    if (paid) {
      const sb = ctx.sb;
      after(() => invoicePaidOrder(sb, d.orderId, "packages-confirm"));
    }
    return NextResponse.json({ paid });
  } catch (err) {
    console.error("[packages/confirm]", err);
    Sentry.captureException(err, { tags: { source: "packages-confirm" } });
    return NextResponse.json({ error: "Confirm failed" }, { status: 500 });
  }
}
