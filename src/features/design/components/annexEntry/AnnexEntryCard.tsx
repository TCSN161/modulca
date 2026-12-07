"use client";

import { useLocale } from "next-intl";
import { uiLocale } from "../../rules/uiText";
import { ANNEX_ENTRY_TEXT as T } from "../../annex/annexEntryText";

/** 5.17 — the "Vreau o anexă" card on the Choose step, above the three land options. */
export default function AnnexEntryCard({ onSelect }: { onSelect: () => void }) {
  const lang = uiLocale(useLocale());
  return (
    <button
      type="button"
      onClick={onSelect}
      data-testid="annex-entry-card"
      className="group mb-5 flex w-full flex-col gap-4 rounded-[12px] border-2 border-brand-amber-400 bg-white p-6 text-left shadow-card transition-all hover:border-brand-amber-500 hover:shadow-subtle md:flex-row md:items-center"
    >
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[12px] bg-brand-amber-50 text-2xl">🌲</div>
      <div className="flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <h2 className="text-base font-bold text-brand-charcoal">{T.cardTitle[lang]}</h2>
          <span className="rounded bg-brand-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-brand-amber-700">{T.badge[lang]}</span>
        </div>
        <p className="text-xs leading-relaxed text-brand-gray">{T.cardText[lang]}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-olive-700 group-hover:text-brand-olive-500">
        {T.cardCta[lang]}
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </button>
  );
}
