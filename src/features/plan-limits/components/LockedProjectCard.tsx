"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { formatPlanDate } from "../usePlanProjects";
import { LockIcon, ProjectThumb } from "./ProjectThumb";

/**
 * Dashboard row for a locked project (5.14): thumbnail, name, date, "Blocat" badge. Actions: View (read-only
 * summary with export), Delete. No edit, no render, no duplicate — the row does not open the editor.
 */
export function LockedProjectCard({ id, name, thumbnail, modules, updatedAt, deleting, onDelete }: {
  id: string;
  name: string;
  thumbnail: string | null;
  modules: number;
  updatedAt: string | null;
  deleting: boolean;
  onDelete: () => void;
}) {
  const t = useTranslations("plan");
  const locale = useLocale();
  const viewHref = `/dashboard/locked?id=${encodeURIComponent(id)}`;
  return (
    <div
      className="flex items-center gap-4 rounded-[12px] bg-brand-bone-100 border border-dashed border-brand-bone-400 p-3"
      data-testid="locked-project-card"
    >
      <Link href={viewHref} className="shrink-0" aria-label={`${t("locked.view")}: ${name}`}>
        <ProjectThumb src={thumbnail} modules={modules} locked />
      </Link>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-brand-charcoal/80 truncate">{name}</h3>
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-charcoal/80 px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-[0.04em] shrink-0">
            <LockIcon className="w-3 h-3" />
            {t("locked.badge")}
          </span>
        </div>
        <p className="text-[11px] text-brand-gray truncate">
          {formatPlanDate(updatedAt, locale)}
          {updatedAt ? " · " : ""}
          {t("locked.cardHint")}
        </p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <Link
          href={viewHref}
          className="text-xs font-semibold text-brand-olive-700 hover:text-brand-olive-900 border border-brand-olive-300 rounded-lg px-3 py-1.5 transition-colors"
        >
          {t("locked.view")}
        </Link>
        <button
          onClick={() => {
            if (confirm(t("view.deleteConfirm"))) onDelete();
          }}
          disabled={deleting}
          className="p-1.5 rounded-lg text-brand-gray hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
          title={t("view.delete")}
          aria-label={t("view.delete")}
        >
          {deleting ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-red-400 border-t-transparent" />
          ) : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
