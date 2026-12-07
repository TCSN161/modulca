"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useProjectId } from "@/shared/hooks/useProjectId";
import { usePlanBlockStore } from "../blockStore";
import { PLAN_BLOCK_MESSAGE_KEY, type PlanBlock } from "../errors";

/** The approved message for a refusal, with the two ways out. */
export function PlanBlockedMessage({ block, onClose }: { block: PlanBlock; onClose?: () => void }) {
  const t = useTranslations("plan");
  const tc = useTranslations("common");
  return (
    <div role="alert" className="rounded-[12px] bg-amber-50 border border-amber-200 p-4" data-testid="plan-blocked">
      <div className="flex items-start gap-3">
        <p className="flex-1 text-sm text-brand-charcoal">{t(PLAN_BLOCK_MESSAGE_KEY[block])}</p>
        {onClose && (
          <button type="button" onClick={onClose} aria-label={tc("close")} className="text-lg leading-none text-amber-800 hover:text-amber-950">
            ×
          </button>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Link href="/dashboard/active-projects" className="text-xs font-bold text-white bg-brand-olive-700 hover:bg-brand-olive-800 rounded-lg px-3 py-1.5 transition-colors">
          {t("locked.chooseActive")}
        </Link>
        <Link href="/pricing" className="text-xs font-bold text-amber-800 border border-amber-300 hover:bg-amber-100 rounded-lg px-3 py-1.5 transition-colors">
          {t("locked.seePlans")}
        </Link>
      </div>
    </div>
  );
}

function FloatingNotice({ block, blockedId, onClose }: { block: PlanBlock; blockedId?: string; onClose: () => void }) {
  const projectId = useProjectId();
  // A refusal for another project must not follow the user into this one.
  if (block !== "createBlocked" && blockedId && blockedId !== projectId) return null;
  return (
    <div className="fixed inset-x-3 bottom-20 z-50 md:inset-x-auto md:right-4 md:bottom-4 md:max-w-md shadow-lg rounded-[12px]">
      <PlanBlockedMessage block={block} onClose={onClose} />
    </div>
  );
}

/** Floating notice for the editor; renders nothing until a save or render is refused. */
export function PlanBlockedNotice() {
  const { block, projectId, clear } = usePlanBlockStore();
  if (!block) return null;
  return <FloatingNotice block={block} blockedId={projectId} onClose={clear} />;
}
