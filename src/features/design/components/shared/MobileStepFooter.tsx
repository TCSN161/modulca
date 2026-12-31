"use client";

import Link from "@/shared/components/SiteLink";
import { useTranslations } from "next-intl";
import { STEP_SLUGS } from "./StepNav";
import FeedbackButton from "@/features/leads/components/FeedbackButton";
import { useProjectId } from "@/shared/hooks/useProjectId";
import { useMoney } from "@/i18n/useMoney";
import { useDesignStats } from "../../store";

interface MobileStepFooterProps {
  /** Zero-based index of the active step */
  activeStep: number;
  /** Shown in the middle instead of the cost estimate */
  info?: string;
}

/**
 * Always-visible bottom bar for mobile step navigation.
 * Shows: ← Previous | Step info | Next →
 * Sits above the MobileBottomNav (mb-16).
 * Hidden on desktop (md:hidden).
 */
export default function MobileStepFooter({ activeStep, info: given }: MobileStepFooterProps) {
  const projectId = useProjectId();
  const t = useTranslations("steps");
  const { eur } = useMoney();
  // The estimate stays in sight while the design changes. Products and the last steps show their own total.
  const total = useDesignStats().totalEstimate;
  const info = given ?? (activeStep >= 2 && activeStep <= 9 && total > 0 ? eur(total) : null);
  const prevStep = activeStep > 0 ? STEP_SLUGS[activeStep - 1] : null;
  const nextStep = activeStep < STEP_SLUGS.length - 1 ? STEP_SLUGS[activeStep + 1] : null;

  return (
    <div className="md:hidden flex items-center justify-between border-t border-gray-200 bg-white px-2 py-1.5 mb-16 shrink-0">
      {prevStep ? (
        <Link
          href={`/project/${projectId}/${prevStep.slug}`}
          className="flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 min-h-[44px] text-[13px] font-semibold text-gray-600 active:bg-gray-50"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          {t(prevStep.slug)}
        </Link>
      ) : (
        <span className="w-16" />
      )}

      <div className="flex min-w-0 items-center gap-1.5" data-step-help-phone>
        <div className="text-center min-w-0 px-1">
          <div className="text-[11px] font-bold text-brand-charcoal">
            {activeStep + 1}/{STEP_SLUGS.length}
          </div>
          {info && (
            <div className="text-xs font-bold text-brand-teal-800 whitespace-nowrap" suppressHydrationWarning data-testid="mobile-step-info">
              {info}
            </div>
          )}
        </div>
        <FeedbackButton docked />
      </div>

      {nextStep ? (
        <Link
          href={`/project/${projectId}/${nextStep.slug}`}
          className="flex items-center gap-1 rounded-lg bg-brand-amber-500 px-3 min-h-[44px] text-[13px] font-bold text-white active:scale-95 transition-transform whitespace-nowrap shadow-sm"
        >
          {t(nextStep.slug)}
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      ) : (
        <span className="text-xs font-bold text-green-600 px-2">{t("done")}</span>
      )}
    </div>
  );
}
