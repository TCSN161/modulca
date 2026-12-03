"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { getTierConfig } from "@/features/auth/types";
import type { PlanProjectsResponse } from "../api";
import { formatPlanDate } from "../usePlanProjects";
import { LockIcon } from "./ProjectThumb";

/**
 * Dashboard banners (5.14). Pass `plan` only when the plan UI is active (enforced + 017), else nothing shows.
 *  - payment failed: while the 14-day grace runs (`paymentGraceUntil`), CTA = Stripe portal;
 *  - plan ended / projects locked: when `lockedCount > 0`, CTA = choose active projects + plans.
 */
export function PlanBanners({ plan, onManagePayment, now = new Date() }: {
  plan: PlanProjectsResponse | null;
  onManagePayment?: () => void;
  now?: Date;
}) {
  const t = useTranslations("plan");
  const locale = useLocale();
  if (!plan) return null;
  const tier = getTierConfig(plan.effectiveTier as Parameters<typeof getTierConfig>[0]).label;
  const grace = plan.paymentGraceUntil && new Date(plan.paymentGraceUntil).getTime() > now.getTime() ? plan.paymentGraceUntil : null;
  const ended = plan.lockedCount > 0 && plan.effectiveTier === "free";
  if (!grace && plan.lockedCount <= 0) return null;

  return (
    <div className="space-y-3 mb-6">
      {grace && (
        <div role="alert" className="rounded-[12px] bg-red-50 border border-red-200 p-4" data-testid="plan-banner-grace">
          <p className="text-sm text-red-900">{t("banner.grace", { date: formatPlanDate(grace, locale) })}</p>
          {onManagePayment ? (
            <button onClick={onManagePayment} className="mt-2 text-xs font-bold text-white bg-red-700 hover:bg-red-800 rounded-lg px-3 py-1.5 transition-colors">
              {t("banner.updatePayment")}
            </button>
          ) : null}
        </div>
      )}
      {plan.lockedCount > 0 && (
        <div role="status" className="rounded-[12px] bg-amber-50 border border-amber-200 p-4" data-testid="plan-banner-locked">
          <p className="flex items-start gap-2 text-sm text-brand-charcoal">
            <LockIcon className="w-4 h-4 mt-0.5 shrink-0 text-amber-700" />
            <span>
              {ended && <span className="block font-semibold">{t("banner.planEnded", { tier })}</span>}
              {t("banner.locked", { n: plan.lockedCount, tier })}
            </span>
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Link href="/dashboard/active-projects" className="text-xs font-bold text-white bg-brand-olive-700 hover:bg-brand-olive-800 rounded-lg px-3 py-1.5 transition-colors">
              {t("locked.chooseActive")}
            </Link>
            <Link href="/pricing" className="text-xs font-bold text-amber-800 border border-amber-300 hover:bg-amber-100 rounded-lg px-3 py-1.5 transition-colors">
              {t("locked.seePlans")}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
