"use client";

import { useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";

export interface UseTab {
  id: string;
  label: string;
  count: string;
  panel: ReactNode;
}

/**
 * Examples by number of modules. Every panel is in the HTML (search engines
 * read them all), only the chosen one shows. Arrow keys, Home and End move.
 * Anything in a panel with data-open-tab="<id>" opens that tab (OtherSizes).
 * Texts come from the server: the browser gets no `showcase` messages.
 */
export default function UseTabs({ tabs, label }: { tabs: UseTab[]; label: string }) {
  const [open, setOpen] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent) => {
    const last = tabs.length - 1;
    const next = { ArrowRight: open === last ? 0 : open + 1, ArrowLeft: open === 0 ? last : open - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setOpen(next);
    refs.current[next]?.focus();
  };

  const onPanelClick = (e: MouseEvent) => {
    const id = (e.target as HTMLElement).closest<HTMLElement>("[data-open-tab]")?.dataset.openTab;
    const next = tabs.findIndex((tab) => tab.id === id);
    if (next < 0) return;
    setOpen(next);
    refs.current[next]?.focus({ preventScroll: true });
    // after the new panel is shown: the page has another height by then
    requestAnimationFrame(() => refs.current[next]?.scrollIntoView?.({ block: "start" }));
  };

  return (
    <>
      <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="mb-6 grid grid-cols-5 gap-1.5 sm:flex sm:gap-3">
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="tab"
            id={`uses-tab-${tab.id}`}
            aria-selected={i === open}
            aria-controls={`uses-panel-${tab.id}`}
            tabIndex={i === open ? 0 : -1}
            onClick={() => setOpen(i)}
            className={`min-h-[52px] scroll-mt-24 rounded-[12px] border px-1 py-2 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-olive-700 sm:px-6 ${
              i === open
                ? "border-brand-olive-700 bg-brand-olive-700 text-white"
                : "border-brand-bone-400 bg-white text-brand-charcoal hover:border-brand-olive-700"
            }`}
          >
            <span className="block whitespace-nowrap text-xs font-bold sm:text-base">{tab.label}</span>
            <span className={`block text-[11px] sm:text-xs ${i === open ? "text-white" : "text-brand-gray"}`}>{tab.count}</span>
          </button>
        ))}
      </div>
      {tabs.map((tab, i) => (
        <div key={tab.id} role="tabpanel" id={`uses-panel-${tab.id}`} aria-labelledby={`uses-tab-${tab.id}`} hidden={i !== open} onClick={onPanelClick}>
          {tab.panel}
        </div>
      ))}
    </>
  );
}
