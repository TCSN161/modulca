"use client";

/**
 * 5.24 — /project/[id]/package: sell the P2 package of one project.
 * Dossier form (A) → server quote (price by group, eligibility) → free
 * watermarked preview → Stripe TEST Checkout → download with the dossier data.
 * Hidden ("not open yet") while PACKAGE_SALES_ENABLED is off on the server.
 * 5.34: the title follows the level the project needs (levels.ts
 * levelForSite); P3 / P4 are not on sale → a "coming soon" card with contents.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useDesignStore } from "@/features/design/store";
import { useLandDesignSync } from "@/features/design/hooks/useLandDesignSync";
import DesignHeader from "@/features/design/components/shared/DesignHeader";
import { uiLocale } from "@/features/design/rules/uiText";
import { useProjectId } from "@/shared/hooks/useProjectId";
import DossierForm from "../dossier/DossierForm";
import { loadDossier } from "../dossier/storage";
import { EMPTY_DOSSIER, type P2Dossier } from "../dossier/types";
import { PREVIEW_WATERMARK_RO } from "../pdf/Watermark";
import { BLOCK_UI, SOFT_REASONS, buildP2Inputs, p2Eligibility } from "../sales/eligibility";
import { isP2Height, isSunk, tallestVariant } from "@/features/design/annex/moduleHeight";
import { SALES_UI } from "../sales/i18n";
import { LEVEL_TITLE } from "../sales/levelUi";
import { levelForSite } from "../levels";
import PackageLevelSoon from "./PackageLevelSoon";
import {
  confirmPayment, downloadP2Pdf, fetchQuote, rememberedSession, rememberSession, startCheckout, type QuoteResponse,
} from "../sales/client";
import BillingForm from "@/features/invoicing/components/BillingForm";
import { billingErrors, EMPTY_BILLING } from "@/features/invoicing/buyer";
import type { BillingInput } from "@/features/invoicing/types";

type Busy = null | "preview" | "pay" | "download" | "checking";
type Notice = null | "cancelled" | "notConfirmed" | "error" | "signIn" | "saveProject" | "ordersNotReady";

function activeProjectName(): string {
  try {
    return (JSON.parse(localStorage.getItem("modulca-active-project") || "{}") as { name?: string }).name ?? "";
  } catch {
    return "";
  }
}

const money = (cents: number, lang: string) =>
  new Intl.NumberFormat(lang === "en" ? "en-IE" : lang === "nl" ? "nl-NL" : "ro-RO", {
    style: "currency", currency: "EUR", minimumFractionDigits: cents % 100 ? 2 : 0,
  }).format(cents / 100);

export default function P2PackagePage() {
  useLandDesignSync();
  const projectId = useProjectId();
  const lang = uiLocale(useLocale());
  const localModules = useDesignStore((s) => s.modules);
  const [dossier, setDossier] = useState<P2Dossier>(EMPTY_DOSSIER);
  const [q, setQ] = useState<QuoteResponse | null>(null);
  const [paid, setPaid] = useState(false);
  const [busy, setBusy] = useState<Busy>(null);
  const [notice, setNotice] = useState<Notice>(null);
  // 4.10: billing data, asked only when the server has invoicing on (q.invoicing).
  const [billing, setBilling] = useState<BillingInput>(EMPTY_BILLING);
  const [billingErr, setBillingErr] = useState(false);

  const cloud = q?.mode === "cloud";
  const modules = cloud && q?.modules ? q.modules : localModules;
  const projectName = (cloud ? q?.projectName : "") || activeProjectName();
  const body = useCallback(
    // 5.31b: the P3 personal part (CNP, ID…) never goes to the P2 quote / checkout API (data minimisation).
    (d: P2Dossier = dossier) => ({ projectId, modules: localModules, dossier: { ...d, p3: undefined }, projectName: activeProjectName(), locale: lang }),
    [projectId, localModules, dossier, lang],
  );

  const refresh = useCallback(async (d?: P2Dossier) => {
    const r = await fetchQuote(body(d));
    setQ(r);
    if (r.paid) setPaid(true);
    if (r.code === "auth_required") setNotice("signIn");
    else if (r.code === "project_not_found") setNotice("saveProject");
    else if (r.enabled && r.ordersReady === false) setNotice("ordersNotReady");
    return r;
  }, [body]);

  // First load: dossier, quote, then the return from Stripe (or the remembered demo payment).
  useEffect(() => {
    let alive = true;
    (async () => {
      let d = EMPTY_DOSSIER;
      try {
        d = (await loadDossier(projectId)).dossier ?? EMPTY_DOSSIER;
      } catch (e) {
        console.error("[P2] dossier load failed", e);
      }
      if (!alive) return;
      setDossier(d);
      setBilling((b) => (b.name ? b : { ...b, name: d.fullName })); // 4.10: billing name prefilled from the dossier
      const r = await refresh(d);
      if (!alive || !r.enabled) return;
      const url = new URL(window.location.href);
      const sessionId = url.searchParams.get("session_id") || (r.mode === "demo" ? rememberedSession(projectId) : null);
      if (url.searchParams.get("cancelled")) setNotice("cancelled");
      if (sessionId && !r.paid) {
        setBusy("checking");
        const ok = await confirmPayment({ ...body(d), sessionId }).catch(() => false);
        if (!alive) return;
        setBusy(null);
        if (ok) {
          setPaid(true);
          if (r.mode === "demo") rememberSession(projectId, sessionId);
        } else if (url.searchParams.get("session_id")) setNotice("notConfirmed");
      }
      if (url.searchParams.has("session_id") || url.searchParams.has("cancelled") || url.searchParams.has("paid")) {
        window.history.replaceState(null, "", url.pathname);
      }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const elig = useMemo(() => p2Eligibility(modules, dossier), [modules, dossier]);
  const hardBlocks = elig.reasons.filter((r) => !SOFT_REASONS.includes(r));
  const sunk = isSunk(tallestVariant(modules.map((m) => m.heightVariant)));
  // 5.31b: medium / tall module → P3 route; the dossier asks the notification data (P3 itself is not on sale yet).
  const p3 = modules.length > 0 && !isP2Height(tallestVariant(modules.map((m) => m.heightVariant)));
  const serverOk = q?.eligibility?.ok ?? false;
  // 5.34: the level from the same route logic as the generator (P2 / P3 / P4); P3 / P4 are not sold yet.
  const level = useMemo(() => {
    if (!modules.length) return "P2" as const;
    const { project, site } = buildP2Inputs(modules, dossier, { projectId: "level" });
    return levelForSite(project, site);
  }, [modules, dossier]);
  const forSale = level === "P2";

  const inputs = (watermark?: string) => ({
    ...buildP2Inputs(modules, dossier, { projectId, projectName }),
    ...(watermark ? { watermark } : {}),
  });

  const runPdf = async (kind: "preview" | "download") => {
    setBusy(kind);
    setNotice(null);
    try {
      await downloadP2Pdf(inputs(kind === "preview" ? PREVIEW_WATERMARK_RO : undefined), modules);
    } catch (e) {
      console.error("[P2] PDF failed", e);
      setNotice("error");
    } finally {
      setBusy(null);
    }
  };

  const pay = async () => {
    setBusy("pay");
    setNotice(null);
    try {
      if (q?.invoicing && billingErrors(billing).length > 0) {
        setBillingErr(true);
        setBusy(null);
        return;
      }
      const r = await startCheckout(q?.invoicing ? { ...body(), billing } : body());
      if (r.url) {
        window.location.href = r.url;
        return;
      }
      if (r.code === "already_paid") setPaid(true);
      else if (r.code === "auth_required") setNotice("signIn");
      else if (r.code === "orders_not_ready" || r.code === "invoicing_not_ready" || r.code === "invoicing_required") setNotice("ordersNotReady");
      else if (r.code === "billing_invalid") setBillingErr(true);
      else setNotice("error");
      await refresh();
    } catch {
      setNotice("error");
    }
    setBusy(null);
  };

  const btn = "rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  const quote = q?.quote;

  return (
    <div className="min-h-screen bg-gray-50">
      <DesignHeader activeStep={11} />
      <main className="mx-auto max-w-3xl px-4 py-6 space-y-5">
        <div>
          <Link href={`/project/${projectId}/finalize`} className="text-xs text-brand-teal-800 hover:underline">← {SALES_UI.back[lang]}</Link>
          <h1 className="mt-2 text-xl font-bold text-brand-teal-800" data-testid="package-title" data-level={level}>{LEVEL_TITLE[level][lang]}</h1>
          {forSale && <p className="mt-1 text-sm text-gray-600">{SALES_UI.pageIntro[lang]}</p>}
        </div>

        {!q && <p className="text-sm text-gray-500">{SALES_UI.loading[lang]}</p>}
        {q && !q.enabled && forSale && (
          <p className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-600" data-testid="p2-not-open">{SALES_UI.notAvailable[lang]}</p>
        )}

        {q?.enabled && (
          <>
            {!paid && (
              <DossierForm projectId={projectId} value={dossier} onChange={setDossier} lang={lang} sunk={sunk} p3={p3} onSaved={(d) => void refresh(d)} />
            )}

            {!forSale && !paid && (
              <PackageLevelSoon level={level} lang={lang} reasons={hardBlocks} dossierShown />
            )}

            {forSale && hardBlocks.length > 0 && !paid && (
              <section className="rounded-xl border border-red-200 bg-red-50 p-4" data-testid="p2-blocked">
                <h2 className="text-sm font-bold text-red-800">{SALES_UI.blockedTitle[lang]}</h2>
                <ul className="mt-2 list-disc pl-5 text-sm text-red-800 space-y-1">
                  {hardBlocks.map((r) => <li key={r}>{BLOCK_UI[r][lang]}</li>)}
                </ul>
              </section>
            )}

            {forSale && q.invoicing && !paid && (
              <BillingForm
                value={billing}
                onChange={setBilling}
                lang={lang}
                showErrors={billingErr}
                disabled={busy !== null}
              />
            )}

            {(forSale || paid) && <section className="rounded-xl border border-gray-200 bg-white p-5 space-y-3" data-testid="p2-buy">
              {quote && !paid && (
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-xs uppercase tracking-wide text-gray-500">{SALES_UI.price[lang]}</span>
                  <span className="text-2xl font-bold text-gray-900" data-testid="p2-price">{money(quote.amountCents, lang)}</span>
                  {quote.amountCents !== quote.fullCents && (
                    <span className="text-sm text-gray-400 line-through">{SALES_UI.insteadOf[lang]} {money(quote.fullCents, lang)}</span>
                  )}
                  <span className="text-xs text-gray-600">{SALES_UI.group[lang]}: {quote.group}</span>
                  {quote.launch && (
                    <span className="rounded bg-brand-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      {SALES_UI.launch[lang]} · {quote.launchLeft} {SALES_UI.launchLeft[lang]}
                    </span>
                  )}
                  {quote.premiumDiscount && <span className="rounded bg-teal-50 px-2 py-0.5 text-xs font-semibold text-brand-teal-800">{SALES_UI.premium[lang]}</span>}
                </div>
              )}

              {paid ? (
                <>
                  <p className="text-sm font-semibold text-green-700" data-testid="p2-paid">{SALES_UI.paid[lang]}</p>
                  {hardBlocks.length > 0 && (
                    <ul className="list-disc pl-5 text-xs text-red-700">{hardBlocks.map((r) => <li key={r}>{BLOCK_UI[r][lang]}</li>)}</ul>
                  )}
                  <button className={`${btn} bg-brand-teal-800 text-white hover:bg-brand-teal-700`} disabled={busy !== null} onClick={() => runPdf("download")}>
                    {busy === "download" ? SALES_UI.generating[lang] : SALES_UI.download[lang]}
                  </button>
                </>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <button
                    className={`${btn} border border-gray-300 bg-white text-gray-800 hover:bg-gray-50`}
                    disabled={busy !== null || hardBlocks.length > 0 || modules.length === 0}
                    onClick={() => runPdf("preview")}
                  >
                    {busy === "preview" ? SALES_UI.generating[lang] : SALES_UI.preview[lang]}
                  </button>
                  <button
                    className={`${btn} bg-brand-amber-500 text-white hover:brightness-95`}
                    disabled={busy !== null || !elig.ok || !serverOk || !quote}
                    onClick={pay}
                    data-testid="p2-pay"
                  >
                    {busy === "pay" ? SALES_UI.redirecting[lang] : `${SALES_UI.pay[lang]}${quote ? ` · ${money(quote.amountCents, lang)}` : ""}`}
                  </button>
                </div>
              )}

              {busy === "checking" && <p className="text-xs text-gray-600">{SALES_UI.checking[lang]}</p>}
              {notice && <p className="text-xs text-amber-800" data-testid="p2-notice">{SALES_UI[notice][lang]}</p>}
              {!paid && hardBlocks.length === 0 && elig.reasons.filter((r) => SOFT_REASONS.includes(r)).map((r) => (
                <p key={r} className="text-xs text-gray-600">{BLOCK_UI[r][lang]}</p>
              ))}
              <p className="text-[11px] text-gray-500">{SALES_UI.testMode[lang]}</p>
              <p className="text-[11px] text-gray-500">{SALES_UI.draftNote[lang]}</p>
            </section>}
          </>
        )}
        {q && !q.enabled && !forSale && <PackageLevelSoon level={level} lang={lang} reasons={hardBlocks} />}
      </main>
    </div>
  );
}
