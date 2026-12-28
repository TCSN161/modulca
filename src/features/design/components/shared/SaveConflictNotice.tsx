"use client";

import { useTranslations } from "next-intl";
import { useProjectId } from "@/shared/hooks/useProjectId";
import { useSaveConflictStore } from "../../saveConflict";

/**
 * Shown when another tab saved this project after this tab loaded it: this tab
 * stops saving it (so nothing is lost) until the page is reloaded.
 */
export default function SaveConflictNotice() {
  const projectId = useProjectId();
  const conflicted = useSaveConflictStore((s) => s.projectIds.includes(projectId));
  return conflicted ? <ConflictMessage /> : null;
}

function ConflictMessage() {
  const t = useTranslations("cloudSave");
  return (
    <div className="fixed inset-x-3 bottom-20 z-50 md:inset-x-auto md:right-4 md:bottom-4 md:max-w-md shadow-lg rounded-[12px]">
      <div role="alert" className="rounded-[12px] bg-amber-50 border border-amber-200 p-4" data-testid="save-conflict">
        <p className="text-sm text-brand-charcoal">{t("conflict")}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-2 text-xs font-bold text-white bg-brand-olive-700 hover:bg-brand-olive-800 rounded-lg px-3 py-1.5 transition-colors"
        >
          {t("reload")}
        </button>
      </div>
    </div>
  );
}
