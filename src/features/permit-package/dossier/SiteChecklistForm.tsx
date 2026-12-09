"use client";

/**
 * 5.28 — the R11 §5 site checklist inside the P2 client dossier, shown only
 * for the sunk low module. Rows come from siteChecklist.ts (data-driven);
 * a failed site shows the "choose the medium module" message right away.
 */
import type { UiLocale } from "@/features/design/rules/uiText";
import { DOSSIER_UI } from "./i18n";
import { SITE_CHECKS, SITE_CHECK_UI, evaluateSiteChecks, type SiteAnswer, type SiteAnswers } from "../siteChecklist";

export default function SiteChecklistForm({
  value,
  onChange,
  lang,
}: {
  value: SiteAnswers;
  onChange: (a: SiteAnswers) => void;
  lang: UiLocale;
}) {
  const res = evaluateSiteChecks(value);
  return (
    <section className="mt-5 rounded-lg border border-amber-200 bg-amber-50/60 p-4" data-testid="p2-site-checklist">
      <h3 className="text-sm font-bold text-brand-teal-800">{SITE_CHECK_UI.title[lang]}</h3>
      <p className="mt-1 text-xs text-gray-600">{SITE_CHECK_UI.intro[lang]}</p>
      <div className="mt-3 space-y-3">
        {SITE_CHECKS.map((c) => (
          <fieldset key={c.id} className="flex flex-col gap-1">
            <legend className={`text-xs font-semibold ${res.failed.includes(c.id) ? "text-red-700" : "text-gray-700"}`}>{c.question[lang]}</legend>
            <div className="flex gap-4 pt-1">
              {(["yes", "no"] as SiteAnswer[]).map((v) => (
                <label key={v} className="inline-flex items-center gap-1.5 text-sm">
                  <input
                    type="radio"
                    name={`site-${c.id}`}
                    value={v}
                    checked={value[c.id] === v}
                    onChange={() => onChange({ ...value, [c.id]: v })}
                  />
                  {v === "yes" ? DOSSIER_UI.yes[lang] : DOSSIER_UI.no[lang]}
                </label>
              ))}
            </div>
            {c.hint && <span className="text-[11px] text-gray-500">{c.hint[lang]}</span>}
          </fieldset>
        ))}
      </div>
      {res.failed.length > 0 && (
        <p className="mt-3 rounded border border-red-200 bg-red-50 p-2 text-xs font-semibold text-red-800" data-testid="site-check-failed">
          {SITE_CHECK_UI.failed[lang]}
        </p>
      )}
      {res.ok && <p className="mt-3 text-xs font-semibold text-green-700" data-testid="site-check-ok">{SITE_CHECK_UI.passed[lang]}</p>}
    </section>
  );
}
