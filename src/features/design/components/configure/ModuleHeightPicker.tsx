"use client";

import { useLocale } from "next-intl";
import { useDesignStore, type ModuleConfig } from "../../store";
import { ANNEX_TYPES } from "../../annex/annexTypes";
import { HEIGHT_ORDER, HEIGHT_TEXT, recommendTaller, recommendText, type HeightVariant } from "../../annex/moduleHeight";
import { uiLocale } from "../../rules/uiText";

/**
 * 5.12 — "Module height" for annex room types: standard (default) or low
 * (≤ 2.5 m total, flat roof, rural no-formalities route). The note with the
 * comfort recommendation and the standard route's steps is always shown next
 * to the option (Costin, 30 Nov). House rooms do not get the option.
 * 5.28: four heights (low · sunk low · medium · tall); the next taller one
 * is always marked "recommended" (Costin, 9 Dec). Low stays selectable.
 */
export default function ModuleHeightPicker({ mod }: { mod: ModuleConfig }) {
  const updateModuleConfig = useDesignStore((s) => s.updateModuleConfig);
  const lang = uiLocale(useLocale());
  const annex = ANNEX_TYPES.find((a) => a.roomType === mod.moduleType);
  if (!annex) return null;

  const current: HeightVariant = mod.heightVariant ?? "standard";
  const options: HeightVariant[] = HEIGHT_ORDER;
  const next = recommendTaller(current, annex.lowModuleOk ? HEIGHT_ORDER : HEIGHT_ORDER.filter((v) => v !== "low"));

  return (
    <div className="mb-5" data-testid="module-height-picker">
      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">{HEIGHT_TEXT.label[lang]}</h4>
      <div className="space-y-1.5" role="radiogroup" aria-label={HEIGHT_TEXT.label[lang]}>
        {options.map((v) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={current === v}
            onClick={() => updateModuleConfig(mod.row, mod.col, { heightVariant: v === "standard" ? undefined : v })}
            className={`flex w-full items-center justify-between rounded-lg border-2 px-3 py-2 text-left text-xs transition-all ${
              current === v ? "border-brand-amber-500 bg-brand-amber-50 font-semibold text-brand-teal-800" : "border-gray-100 bg-white text-gray-600 hover:border-gray-200"
            }`}
          >
            <span>{HEIGHT_TEXT[v][lang]}</span>
            {current === v && <span className="text-brand-amber-500">✓</span>}
            {next === v && (
              <span className="ml-2 shrink-0 rounded bg-brand-teal-800 px-1.5 py-0.5 text-[10px] font-semibold text-white" data-testid="height-recommended">
                {HEIGHT_TEXT.recommended[lang]}
              </span>
            )}
          </button>
        ))}
      </div>
      {!annex.lowModuleOk && current === "low" && (
        <p className="mt-1.5 text-[11px] font-semibold text-amber-700" data-testid="low-not-for-type">{HEIGHT_TEXT.notForType[lang]}</p>
      )}
      {next && <p className="mt-1.5 text-[11px] font-semibold text-brand-teal-800" data-testid="height-recommend-text">{recommendText(next)[lang]}</p>}
      <p className="mt-1.5 text-[11px] leading-snug text-gray-500" data-testid="low-module-note">{HEIGHT_TEXT.note[lang]}</p>
      {annex.note && <p className="mt-1.5 text-[11px] leading-snug text-gray-500">{annex.note[lang]}</p>}
    </div>
  );
}
