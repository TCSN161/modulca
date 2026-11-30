"use client";

/**
 * A1 (5.10): layout-rule warnings for the active module, in the furnishing
 * step. Warn only, never blocks. Runs on the module's real walls and on the
 * user's moves (furniture overrides). Hovering a row highlights its items.
 */
import { useDeferredValue, useMemo } from "react";
import { useLocale } from "next-intl";
import type { ModuleConfig } from "../../store";
import { checkLayout } from "../../rules/check";
import { moduleCheckInput } from "../../rules/adapt";
import { LAYOUT_RULES } from "../../rules/rules";
import { RULE_UI, SEVERITY_TEXT, uiLocale } from "../../rules/uiText";
import type { Severity, Violation } from "../../rules/types";

const SEVERITY_STYLE: Record<Severity, { dot: string; text: string }> = {
  block: { dot: "bg-red-500", text: "text-red-700" },
  warn: { dot: "bg-amber-500", text: "text-amber-700" },
  recommend: { dot: "bg-sky-500", text: "text-sky-700" },
};
const ORDER: Severity[] = ["block", "warn", "recommend"];

/** Violations of the module, one row per rule + items (two windows = one row). */
export function moduleViolations(mod: ModuleConfig): Violation[] {
  const { room, items } = moduleCheckInput(mod);
  const seen = new Set<string>();
  return checkLayout(room, items)
    .filter((v) => {
      const key = `${v.ruleId}|${v.items.join(",")}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => ORDER.indexOf(a.severity) - ORDER.indexOf(b.severity));
}

interface Props {
  module: ModuleConfig;
  /** Item id → label shown to the user. */
  labels: Record<string, string>;
  onHover: (ids: string[] | null) => void;
}

export default function RuleWarningsPanel({ module, labels, onHover }: Props) {
  const lang = uiLocale(useLocale());
  // Dragging updates overrides on every pointer move: let the check lag a frame.
  const deferred = useDeferredValue(module);
  const violations = useMemo(() => moduleViolations(deferred), [deferred]);

  return (
    <section className="border-t border-gray-200 p-4" data-testid="rule-warnings">
      <div className="mb-2 flex items-center gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">{RULE_UI.title[lang]}</h3>
        <span
          className="rounded bg-gray-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-gray-500"
          title={RULE_UI.draftHint[lang]}
        >
          {RULE_UI.draft[lang]}
        </span>
      </div>
      {violations.length === 0 ? (
        <p className="text-[11px] text-gray-500">{RULE_UI.clean[lang]}</p>
      ) : (
        <ul className="space-y-1" onMouseLeave={() => onHover(null)}>
          {violations.map((v, i) => {
            const rule = LAYOUT_RULES.find((r) => r.id === v.ruleId);
            const st = SEVERITY_STYLE[v.severity];
            return (
              <li
                key={`${v.ruleId}-${v.items.join(",")}-${i}`}
                onMouseEnter={() => onHover(v.items.length ? v.items : null)}
                className="cursor-default rounded-md px-2 py-1.5 hover:bg-gray-50"
                data-severity={v.severity}
              >
                <div className="flex items-start gap-2">
                  <span className={`mt-1 h-2 w-2 flex-shrink-0 rounded-full ${st.dot}`} aria-hidden />
                  <div className="min-w-0">
                    <div className="text-[11px] leading-snug text-gray-700">
                      <span className={`font-semibold ${st.text}`}>{SEVERITY_TEXT[v.severity][lang]}:</span>{" "}
                      {rule?.text[lang] ?? v.ruleId}
                    </div>
                    <div className="text-[10px] text-gray-400">
                      {v.ruleId}
                      {v.items.length > 0 && <> · {v.items.map((id) => labels[id] ?? id).join(", ")}</>}
                      {v.measured !== undefined && v.required !== undefined && rule?.check.type !== "windowHeight" && (
                        <> · {RULE_UI.measured[lang]} {v.measured} cm, {RULE_UI.needed[lang]} {v.required} cm</>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-2 text-[9px] leading-snug text-gray-400">{RULE_UI.draftHint[lang]}</p>
    </section>
  );
}
