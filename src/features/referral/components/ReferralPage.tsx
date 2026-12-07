"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useAuthStore } from "@/features/auth/store";
import { useAuthReady } from "@/features/design/hooks/useAuthReady";
import { formatPlanDate } from "@/features/plan-limits/usePlanProjects";
import { friendRows, mailtoShareUrl, useReferral, whatsappShareUrl } from "../useReferral";

/**
 * Referral page (5.14): personal link (copy / WhatsApp / email — always sent by the user from their own app),
 * anonymous status list from counts, months this year vs cap, plain rules. Hidden when REFERRAL_ENABLED is off.
 */
export function ReferralPage() {
  const t = useTranslations("referral");
  const locale = useLocale();
  const authReady = useAuthReady();
  const { userId } = useAuthStore();
  const { data, loaded } = useReferral(authReady && !!userId);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(data.link);
    } catch {
      const el = document.getElementById("referral-link") as HTMLInputElement | null;
      el?.select();
      document.execCommand?.("copy");
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const rows = friendRows(data?.stats ?? null);
  const shareText = data ? t("shareText", { link: data.link }) : "";
  const btn = "text-xs font-semibold rounded-lg px-3 py-1.5 transition-colors";

  return (
    <div className="flex flex-col min-h-screen bg-brand-bone-100">
      <div className="max-w-2xl w-full mx-auto py-8 px-4 md:px-6">
        <Link href="/dashboard" className="text-xs font-semibold text-brand-olive-700 hover:text-brand-olive-900">
          {t("back")}
        </Link>

        {!authReady || (!!userId && !loaded) ? (
          <div className="flex items-center justify-center py-16" aria-label={t("loading")}>
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-olive-700 border-t-transparent" />
          </div>
        ) : !data ? (
          <p className="mt-8 rounded-[12px] bg-white border border-brand-bone-300/60 p-5 text-sm text-brand-gray" data-testid="referral-unavailable">
            {t("unavailable")}
          </p>
        ) : (
          <>
            <h1 className="mt-6 text-2xl md:text-3xl font-bold text-brand-charcoal tracking-heading">{t("title")}</h1>
            <p className="mt-2 text-sm text-brand-gray">{t("intro")}</p>

            {/* Link + share */}
            <div className="mt-6 rounded-[12px] bg-white border border-brand-bone-300/60 p-5">
              <label htmlFor="referral-link" className="text-[10px] font-bold text-brand-gray uppercase tracking-[0.05em]">
                {t("yourLink")}
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="referral-link"
                  readOnly
                  value={data.link}
                  onFocus={(e) => e.currentTarget.select()}
                  className="flex-1 min-w-0 rounded-lg border border-brand-bone-300 bg-brand-bone-100 px-3 py-2 text-sm text-brand-charcoal"
                />
                <button onClick={copy} className={`${btn} text-white bg-brand-olive-700 hover:bg-brand-olive-800`}>
                  {copied ? t("copied") : t("copyLink")}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={whatsappShareUrl(shareText)} target="_blank" rel="noopener noreferrer" className={`${btn} text-brand-olive-700 border border-brand-olive-300 hover:bg-brand-olive-50`}>
                  {t("share")}
                </a>
                <a href={mailtoShareUrl(t("emailSubject"), shareText)} className={`${btn} text-brand-olive-700 border border-brand-olive-300 hover:bg-brand-olive-50`}>
                  {t("email")}
                </a>
              </div>
              {data.inBeta && <p className="mt-3 text-xs text-brand-gray">{t("betaNote")}</p>}
              {!data.rewardsEnabled && <p className="mt-1 text-xs text-amber-700">{t("rewardsOff")}</p>}
              {data.bonusPremiumUntil && new Date(data.bonusPremiumUntil).getTime() > Date.now() && (
                <p className="mt-1 text-xs font-semibold text-brand-olive-700">{t("bonusUntil", { date: formatPlanDate(data.bonusPremiumUntil, locale) })}</p>
              )}
            </div>

            {/* Progress */}
            <h2 className="mt-8 mb-3 text-base font-bold text-brand-charcoal">{t("progressTitle")}</h2>
            <div className="grid grid-cols-3 gap-3">
              {(["pending", "activated", "paid"] as const).map((k) => (
                <div key={k} className="rounded-[12px] bg-brand-bone-200 p-4">
                  <div className="text-[10px] font-bold text-brand-gray uppercase tracking-[0.05em]">{t(`stats.${k}`)}</div>
                  <div className="mt-1 text-2xl font-bold text-brand-charcoal" data-testid={`referral-stat-${k}`}>{data.stats?.[k] ?? 0}</div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm font-semibold text-brand-charcoal" data-testid="referral-months">
              {t("monthsThisYear", { n: data.stats?.monthsThisYear ?? 0, cap: data.stats?.monthsCap ?? data.rules.maxMonthsPerYear })}
            </p>
            {rows.length === 0 ? (
              <p className="mt-3 text-xs text-brand-gray">{t("noFriends")}</p>
            ) : (
              <ul className="mt-3 divide-y divide-brand-bone-300/60 rounded-[12px] bg-white border border-brand-bone-300/60">
                {rows.map((s, i) => (
                  <li key={i} className="flex items-center justify-between px-4 py-2 text-sm">
                    <span className="text-brand-charcoal">{t("friend", { n: i + 1 })}</span>
                    <span className={`text-xs font-semibold ${s === "pending" ? "text-brand-gray" : "text-brand-olive-700"}`}>{t(`status.${s}`)}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Rules */}
            <h2 className="mt-8 mb-3 text-base font-bold text-brand-charcoal">{t("rulesTitle")}</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-brand-gray">
              <li>{t("rules.friend", { days: data.rules.friendTrialDays })}</li>
              <li>{t("rules.activation", { window: data.rules.activationWindowDays, hold: data.rules.activationHoldDays })}</li>
              <li>{t("rules.paid", { hold: data.rules.paidHoldDays })}</li>
              <li>{t("rules.cap", { cap: data.rules.maxMonthsPerYear, pending: data.rules.maxPending })}</li>
              <li>{t("rules.noCash")}</li>
            </ul>
            <Link href="/terms" className="mt-3 inline-block text-xs font-semibold text-brand-olive-700 hover:text-brand-olive-900">
              {t("termsLink")} →
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
