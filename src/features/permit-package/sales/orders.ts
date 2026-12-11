/**
 * 5.24 — package orders (table `package_orders`, migration 018). SERVICE ROLE
 * only: import from API routes / the Stripe webhook, never from the browser.
 *
 * An order is created "pending" before the Stripe Checkout Session, with a
 * snapshot of the modules that were priced (what is paid = what is delivered).
 * The webhook (and the success-page check, as a fallback) mark it "paid";
 * both go through markOrderPaid, which is idempotent.
 */
import type Stripe from "stripe";
import type { AnnexGroup } from "./config";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Sb = any;

/** Checkout Session metadata `kind` for a documentation package (vs subscriptions). */
export const PACKAGE_KIND = "doc-package";

export type OrderStatus = "pending" | "paid" | "refunded" | "expired";

export interface PackageOrder {
  id: string;
  user_id: string | null;
  project_id: string | null;
  level: string;
  annex_group: AnnexGroup;
  amount_cents: number;
  currency: string;
  launch_price: boolean;
  premium_discount: boolean;
  status: OrderStatus;
  stripe_session_id: string | null;
  stripe_payment_intent: string | null;
  /** 5.35: upgradeFrom = id of the paid P2 order credited toward this P3 order. */
  snapshot: { modules?: unknown[]; upgradeFrom?: string } | null;
  paid_at: string | null;
  livemode?: boolean;
}

/** Table or column missing: migration 018 not applied yet. */
export function isMissingTable(err: { code?: string } | null | undefined): boolean {
  return !!err && ["42P01", "42703", "PGRST204", "PGRST205"].includes(err.code ?? "");
}

/**
 * Paid orders that count toward the launch places. Only orders of the same
 * Stripe mode count: TEST payments never use up the launch price of live sales.
 */
export async function countPaidOrders(sb: Sb, livemode: boolean, level = "P2"): Promise<number> {
  const { count, error } = await sb
    .from("package_orders")
    .select("id", { count: "exact", head: true })
    .eq("level", level)
    .eq("status", "paid")
    .eq("livemode", livemode);
  if (error) throw error;
  return count ?? 0;
}

export async function findPaidOrder(sb: Sb, userId: string, projectId: string, level = "P2"): Promise<PackageOrder | null> {
  const { data, error } = await sb
    .from("package_orders")
    .select("*")
    .eq("user_id", userId)
    .eq("project_id", projectId)
    .eq("level", level)
    .eq("status", "paid")
    .order("paid_at", { ascending: false })
    .limit(1);
  if (error) throw error;
  return ((data as PackageOrder[] | null) ?? [])[0] ?? null;
}

/**
 * 5.35 — has this P2 order already been credited toward a PAID P3 order?
 * The upgrade credit counts once per order (4.08 §9 Q3). A refunded P3 frees it.
 */
export async function isCreditUsed(sb: Sb, p2OrderId: string): Promise<boolean> {
  const { count, error } = await sb
    .from("package_orders")
    .select("id", { count: "exact", head: true })
    .eq("level", "P3")
    .eq("status", "paid")
    .eq("snapshot->>upgradeFrom", p2OrderId);
  if (error) throw error;
  return (count ?? 0) > 0;
}

export interface NewOrder {
  userId: string;
  projectId: string;
  level: "P2" | "P3";
  group: AnnexGroup;
  amountCents: number;
  currency: string;
  launch: boolean;
  premium: boolean;
  livemode: boolean;
  modules: unknown[];
  /** 5.35: P3 bought with the P2 amount credited (one credit per P2 order). */
  upgradeFrom?: string;
}

export async function createPendingOrder(sb: Sb, o: NewOrder): Promise<string> {
  const { data, error } = await sb
    .from("package_orders")
    .insert({
      user_id: o.userId,
      project_id: o.projectId,
      level: o.level,
      annex_group: o.group,
      amount_cents: o.amountCents,
      currency: o.currency,
      launch_price: o.launch,
      premium_discount: o.premium,
      livemode: o.livemode,
      status: "pending",
      snapshot: { modules: o.modules, ...(o.upgradeFrom ? { upgradeFrom: o.upgradeFrom } : {}) },
    })
    .select("id")
    .single();
  if (error) throw error;
  return (data as { id: string }).id;
}

/** Unique key of a free upgrade, kept in stripe_session_id (unique column): one per P2 order. */
export const freeUpgradeKey = (p2OrderId: string) => `free-upgrade:${p2OrderId}`;

/**
 * 5.35 — P2 → P3 upgrade whose remainder is below Stripe's minimum: the P3
 * order is stored paid, amount 0, without Stripe (Costin, 12 Dec 2026).
 * Idempotent: the unique key lets one insert win; a repeat or a parallel
 * request finds the paid order and returns its id. No invoice (nothing charged).
 */
export async function createFreeUpgrade(
  sb: Sb,
  o: Omit<NewOrder, "level" | "amountCents" | "upgradeFrom"> & { upgradeFrom: string },
  now: Date = new Date(),
): Promise<string> {
  const key = freeUpgradeKey(o.upgradeFrom);
  const { data, error } = await sb
    .from("package_orders")
    .insert({
      user_id: o.userId,
      project_id: o.projectId,
      level: "P3",
      annex_group: o.group,
      amount_cents: 0,
      currency: o.currency,
      launch_price: o.launch,
      premium_discount: o.premium,
      livemode: o.livemode,
      status: "paid",
      paid_at: now.toISOString(),
      stripe_session_id: key,
      snapshot: { modules: o.modules, upgradeFrom: o.upgradeFrom },
    })
    .select("id")
    .single();
  if (!error) return (data as { id: string }).id;
  if ((error as { code?: string }).code !== "23505") throw error;
  const { data: row, error: readErr } = await sb
    .from("package_orders")
    .select("id")
    .eq("stripe_session_id", key)
    .eq("user_id", o.userId)
    .eq("status", "paid")
    .maybeSingle();
  if (readErr) throw readErr;
  if (!row) throw error;
  return (row as { id: string }).id;
}

export async function attachSession(sb: Sb, orderId: string, sessionId: string): Promise<void> {
  const { error } = await sb.from("package_orders").update({ stripe_session_id: sessionId }).eq("id", orderId);
  if (error) throw error;
}

export type PaidDecision =
  | { ok: true; orderId: string; sessionId: string; paymentIntent: string | null; amountCents: number }
  | { ok: false; reason: "not-a-package" | "not-paid" | "no-order" };

/** Pure: does this Checkout Session pay a package order? */
export function decideOrderPaid(
  s: Pick<Stripe.Checkout.Session, "id" | "mode" | "payment_status" | "metadata" | "payment_intent" | "amount_total">,
): PaidDecision {
  if (s.mode !== "payment" || s.metadata?.kind !== PACKAGE_KIND) return { ok: false, reason: "not-a-package" };
  if (s.payment_status !== "paid") return { ok: false, reason: "not-paid" };
  const orderId = s.metadata?.orderId;
  if (!orderId) return { ok: false, reason: "no-order" };
  const pi = typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id ?? null;
  return { ok: true, orderId, sessionId: s.id, paymentIntent: pi, amountCents: s.amount_total ?? -1 };
}

export type MarkResult = "marked" | "already-paid" | "ignored" | "mismatch";

/**
 * Mark the order paid. Idempotent: only a "pending" order whose session id and
 * amount match changes; a repeated webhook / page check returns "already-paid".
 */
export async function markOrderPaid(
  sb: Sb,
  s: Parameters<typeof decideOrderPaid>[0],
  now: Date = new Date(),
): Promise<MarkResult> {
  const d = decideOrderPaid(s);
  if (!d.ok) return "ignored";
  const { data, error } = await sb
    .from("package_orders")
    .update({ status: "paid", paid_at: now.toISOString(), stripe_payment_intent: d.paymentIntent })
    .eq("id", d.orderId)
    .eq("stripe_session_id", d.sessionId)
    .eq("amount_cents", d.amountCents)
    .eq("status", "pending")
    .select("id");
  if (error) throw error;
  if (((data as unknown[] | null) ?? []).length > 0) return "marked";
  const { data: row, error: readErr } = await sb
    .from("package_orders")
    .select("status, stripe_session_id")
    .eq("id", d.orderId)
    .maybeSingle();
  if (readErr) throw readErr;
  const r = row as { status: OrderStatus; stripe_session_id: string | null } | null;
  if (r && r.stripe_session_id === d.sessionId && r.status === "paid") return "already-paid";
  return "mismatch";
}

/**
 * charge.refunded (full refund): the order stops unlocking the download.
 * 5.35: a P2 refunded AFTER its amount was credited toward a P3 changes only
 * the P2 order. The P3 stays paid and nothing is recovered (Costin, 12 Dec
 * 2026). Refunded before the upgrade → no credit (only paid P2 orders count).
 */
export async function markOrderRefunded(sb: Sb, paymentIntentId: string): Promise<number> {
  const { data, error } = await sb
    .from("package_orders")
    .update({ status: "refunded" })
    .eq("stripe_payment_intent", paymentIntentId)
    .eq("status", "paid")
    .select("id");
  if (error) throw error;
  return ((data as unknown[] | null) ?? []).length;
}
