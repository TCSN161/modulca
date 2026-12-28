/**
 * 5.24 — shared server I/O for the /api/packages/* routes. SERVICE ROLE; never
 * import from the browser.
 *
 * Two modes:
 *  - cloud (Supabase configured): the caller must be signed in and own the
 *    project; modules and dossier are read from the database, never from the body;
 *  - demo (no Supabase, local dev only): modules + dossier come from the body,
 *    there is no order table and the paid state is the verified Stripe session.
 */
import type { NextRequest } from "next/server";
import Stripe from "stripe";
import { getAuthenticatedUser, type AuthenticatedUser } from "@/shared/lib/api-auth";
import { getSupabaseServer } from "@/shared/lib/supabase-server";
import type { BillingProfile } from "@/app/api/stripe/billing";
import type { ModuleConfig } from "@/features/design/store";
import { readSavedModules } from "@/features/design/savedModules";
import { normalizeDossier, type P2Dossier } from "../dossier/types";
import { isP3SalesEnabled, isPackageSalesEnabled, isStripeKeyAllowed } from "./config";
import { annexGroup, isPremiumSubscriber, quotePackage, type PackageQuote, type SoldLevel } from "./pricing";
import { p2Eligibility, type P2Eligibility } from "./eligibility";
import { packageLevel, p3SaleEligibility, type P3SaleEligibility } from "./eligibilityP3";
import { countPaidOrders, findPaidOrder, isCreditUsed, isMissingTable, type PackageOrder } from "./orders";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Sb = any;

export interface SaleContext {
  mode: "cloud" | "demo";
  user: AuthenticatedUser | null;
  sb: Sb | null;
  projectId: string;
  projectName: string;
  modules: ModuleConfig[];
  dossier: P2Dossier;
  profile: BillingProfile | null;
}

export type Fail = { ok: false; status: number; code: string; error: string };
export const fail = (status: number, code: string, error: string): Fail => ({ ok: false, status, code, error });

export function salesGate(): Fail | null {
  return isPackageSalesEnabled() ? null : fail(404, "sales_disabled", "Package sales are not enabled");
}

const isLiveKey = (key: string | undefined) => !!key && (key.startsWith("sk_live_") || key.startsWith("rk_live_"));

/** Stripe client with an allowed key (TEST only unless PACKAGE_SALES_ALLOW_LIVE=1). */
export function getSalesStripe(): { ok: true; stripe: Stripe; livemode: boolean } | Fail {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return fail(503, "stripe_missing", "STRIPE_SECRET_KEY not configured");
  if (!isStripeKeyAllowed(key)) return fail(503, "live_key_refused", "Package sales run with a Stripe TEST key only");
  return { ok: true, stripe: new Stripe(key, { apiVersion: "2026-08-26.dahlia" }), livemode: isLiveKey(key) };
}

const asModules = (v: unknown): ModuleConfig[] => (Array.isArray(v) ? (v as ModuleConfig[]) : []);

export async function loadSaleContext(
  req: NextRequest,
  body: { projectId?: unknown; modules?: unknown; dossier?: unknown; projectName?: unknown },
): Promise<{ ok: true; ctx: SaleContext } | Fail> {
  const projectId = typeof body.projectId === "string" ? body.projectId.slice(0, 80) : "";
  if (!projectId) return fail(400, "missing_project", "Missing projectId");

  const sb = getSupabaseServer() as Sb | null;
  if (!sb) {
    return {
      ok: true,
      ctx: {
        mode: "demo",
        user: null,
        sb: null,
        projectId,
        projectName: typeof body.projectName === "string" ? body.projectName.slice(0, 120) : "",
        modules: asModules(body.modules),
        dossier: normalizeDossier(body.dossier),
        profile: null,
      },
    };
  }

  const user = await getAuthenticatedUser(req);
  if (!user) return fail(401, "auth_required", "Authentication required");

  let row: { name?: string; data?: { modules?: unknown; wallsVersion?: unknown }; client_dossier?: unknown } | null = null;
  let dossierFromBody = false;
  const first = await sb.from("projects").select("id, name, data, client_dossier")
    .eq("id", projectId).eq("user_id", user.id).is("deleted_at", null).maybeSingle();
  if (first.error?.code === "42703") {
    // Migration 018 not applied: the dossier lives in the browser (localStorage) until then.
    const retry = await sb.from("projects").select("id, name, data")
      .eq("id", projectId).eq("user_id", user.id).is("deleted_at", null).maybeSingle();
    if (retry.error) throw retry.error;
    row = retry.data;
    dossierFromBody = true;
  } else if (first.error) {
    if (first.error.code === "22P02") return fail(404, "project_not_found", "Project not found"); // not a uuid
    throw first.error;
  } else {
    row = first.data;
  }
  if (!row) return fail(404, "project_not_found", "Project not found");

  const { data: profile } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return {
    ok: true,
    ctx: {
      mode: "cloud",
      user,
      sb,
      projectId,
      projectName: row.name ?? "",
      // the same house the browser shows (old automatic walls repaired); the row is not written
      modules: readSavedModules(row.data?.modules, row.data?.wallsVersion),
      dossier: normalizeDossier(dossierFromBody ? body.dossier : row.client_dossier),
      profile: (profile as BillingProfile | null) ?? null,
    },
  };
}

/* ── Price + eligibility + paid state of one project ── */


export interface SaleState {
  /** 5.35: the level sold to this project (always P2 while PACKAGE_SALES_P3_ENABLED is off). */
  level: SoldLevel;
  quote: PackageQuote;
  eligibility: P2Eligibility | P3SaleEligibility;
  /** Paid order of this project (cloud), null otherwise. */
  paidOrder: PackageOrder | null;
  /** false = migration 018 not applied (cloud): no checkout yet. */
  ordersReady: boolean;
  /** 5.35 P3: id of this project's paid P2 order credited toward P3 (quote.creditCents). */
  creditFrom?: string;
}

/**
 * 5.35 — which level this project buys. P2 unless P3 sales are on and either
 * a P3 order is already paid (it stays P3, snapshot) or the project needs P3
 * now (medium / tall module, > 20 m², foundation). A P4 project stays on the
 * P2 path as before (the page shows "În curând" for P4).
 */
export async function saleLevel(ctx: SaleContext): Promise<SoldLevel> {
  if (!isP3SalesEnabled()) return "P2";
  if (ctx.sb && ctx.user) {
    try {
      if (await findPaidOrder(ctx.sb, ctx.user.id, ctx.projectId, "P3")) return "P3";
    } catch (e) {
      if (!isMissingTable(e as { code?: string })) throw e;
    }
  }
  return packageLevel(ctx.modules, ctx.dossier) === "P3" ? "P3" : "P2";
}

export async function saleState(ctx: SaleContext): Promise<SaleState> {
  const level = await saleLevel(ctx);
  const livemode = isLiveKey(process.env.STRIPE_SECRET_KEY);
  let paidOrders = 0;
  let paidOrder: PackageOrder | null = null;
  let ordersReady = true;
  let credit: PackageOrder | null = null;
  if (ctx.sb && ctx.user) {
    try {
      // Launch places count per level AND per Stripe mode (TEST never uses up live places).
      paidOrders = await countPaidOrders(ctx.sb, livemode, level);
      paidOrder = await findPaidOrder(ctx.sb, ctx.user.id, ctx.projectId, level);
      if (level === "P3" && !paidOrder) {
        // Upgrade credit: this project's paid P2 (same Stripe mode), once per P2 order (4.08 §9 Q3).
        const p2 = await findPaidOrder(ctx.sb, ctx.user.id, ctx.projectId, "P2");
        if (p2 && (p2.livemode ?? false) === livemode && !(await isCreditUsed(ctx.sb, p2.id))) credit = p2;
      }
    } catch (e) {
      if (!isMissingTable(e as { code?: string })) throw e;
      ordersReady = false;
    }
  }
  // A paid project keeps the modules it was priced with (snapshot).
  const modules = paidOrder?.snapshot?.modules ? (paidOrder.snapshot.modules as ModuleConfig[]) : ctx.modules;
  const base = { group: annexGroup(modules), paidOrders, premium: isPremiumSubscriber(ctx.profile) };
  if (level === "P2") {
    return { level, quote: quotePackage("P2", base), eligibility: p2Eligibility(modules, ctx.dossier), paidOrder, ordersReady };
  }
  return {
    level,
    quote: quotePackage("P3", { ...base, creditCents: credit?.amount_cents ?? 0 }),
    eligibility: p3SaleEligibility(modules, ctx.dossier),
    paidOrder,
    ordersReady,
    ...(credit ? { creditFrom: credit.id } : {}),
  };
}
