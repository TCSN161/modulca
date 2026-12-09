import { NextRequest, NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { getSalesStripe, loadSaleContext, saleState, salesGate } from "@/features/permit-package/sales/server";
import { attachSession, createPendingOrder, PACKAGE_KIND } from "@/features/permit-package/sales/orders";

export const dynamic = "force-dynamic";

const STRIPE_LOCALES = new Set(["ro", "en", "nl"]);

/**
 * POST /api/packages/checkout (5.24)
 * Body: { projectId, locale?, modules?, dossier?, projectName? } (modules / dossier: demo mode only).
 * One-off Stripe Checkout (TEST key only) for the P2 package of one project.
 * Price, group and eligibility are computed here, never taken from the body.
 * Returns { url } of the hosted Checkout page.
 */
export async function POST(req: NextRequest) {
  const gate = salesGate();
  if (gate) return NextResponse.json({ error: gate.error, code: gate.code }, { status: gate.status });
  const s = getSalesStripe();
  if (!s.ok) return NextResponse.json({ error: s.error, code: s.code }, { status: s.status });
  try {
    const body = await req.json().catch(() => ({}));
    const loaded = await loadSaleContext(req, body);
    if (!loaded.ok) return NextResponse.json({ error: loaded.error, code: loaded.code }, { status: loaded.status });
    const { ctx } = loaded;
    const st = await saleState(ctx);

    if (!st.ordersReady) {
      return NextResponse.json({ error: "Orders table missing (migration 018)", code: "orders_not_ready" }, { status: 503 });
    }
    if (st.paidOrder) return NextResponse.json({ error: "Already paid", code: "already_paid" }, { status: 409 });
    if (!st.eligibility.ok) {
      return NextResponse.json({ error: "Not eligible for P2", code: "not_eligible", reasons: st.eligibility.reasons }, { status: 422 });
    }

    const q = st.quote;
    const orderId = ctx.sb && ctx.user
      ? await createPendingOrder(ctx.sb, {
          userId: ctx.user.id,
          projectId: ctx.projectId,
          level: "P2",
          group: q.group,
          amountCents: q.amountCents,
          currency: q.currency,
          launch: q.launch,
          premium: q.premiumDiscount,
          livemode: s.livemode,
          modules: ctx.modules,
        })
      : "demo";

    const metadata = {
      kind: PACKAGE_KIND,
      orderId,
      projectId: ctx.projectId,
      level: "P2",
      group: q.group,
      launch: q.launch ? "1" : "0",
      premium: q.premiumDiscount ? "1" : "0",
      ...(ctx.user ? { userId: ctx.user.id } : {}),
    };
    const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "https://www.modulca.eu";
    const back = `${origin}/project/${encodeURIComponent(ctx.projectId)}/package`;
    const locale = typeof body.locale === "string" && STRIPE_LOCALES.has(body.locale) ? body.locale : "auto";

    const session = await s.stripe.checkout.sessions.create(
      {
        mode: "payment",
        payment_method_types: ["card"],
        customer_email: ctx.user?.email || undefined,
        client_reference_id: ctx.user?.id,
        locale: locale as "ro" | "en" | "nl" | "auto",
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: q.currency,
              unit_amount: q.amountCents,
              product_data: {
                name: "ModulCA — pachet P2 „anexă fără formalități”",
                description: `Documentație anexă < 20 m² (art. 299 CATUC) · grupa ${q.group}${q.launch ? " · preț de lansare" : ""}${q.premiumDiscount ? " · −30% Premium" : ""}`,
              },
            },
          },
        ],
        success_url: `${back}?paid=1&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${back}?cancelled=1`,
        metadata,
        payment_intent_data: { metadata },
      },
      { idempotencyKey: orderId === "demo" ? undefined : `pkg-${orderId}` },
    );

    if (ctx.sb && orderId !== "demo") await attachSession(ctx.sb, orderId, session.id);
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[packages/checkout]", err);
    Sentry.captureException(err, { tags: { source: "packages-checkout" } });
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}
