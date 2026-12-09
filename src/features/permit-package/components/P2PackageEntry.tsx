"use client";

/**
 * 5.24 — small card that links a project to its P2 package page. Renders
 * nothing while package sales are off (server flag) or the project is not a
 * P2-height annex (low or sunk low, 5.28). Meant for the Finalize step: MAIN mounts it with one line
 * (FinalizePage is a hotspot file, so it is not edited here).
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useDesignStore } from "@/features/design/store";
import { isP2Height } from "@/features/design/annex/moduleHeight";
import { uiLocale } from "@/features/design/rules/uiText";
import { useProjectId } from "@/shared/hooks/useProjectId";
import { EMPTY_DOSSIER } from "../dossier/types";
import { fetchQuote } from "../sales/client";
import { SALES_UI } from "../sales/i18n";

export default function P2PackageEntry() {
  const projectId = useProjectId();
  const lang = uiLocale(useLocale());
  const modules = useDesignStore((s) => s.modules);
  const [show, setShow] = useState(false);
  const lowAnnex = modules.length > 0 && modules.every((m) => isP2Height(m.heightVariant));

  useEffect(() => {
    if (!lowAnnex) return;
    let alive = true;
    fetchQuote({ projectId, modules, dossier: EMPTY_DOSSIER })
      .then((r) => { if (alive) setShow(r.enabled); })
      .catch(() => {});
    return () => { alive = false; };
  }, [projectId, lowAnnex, modules]);

  if (!lowAnnex || !show) return null;
  return (
    <div className="rounded-xl border border-brand-amber-500/40 bg-amber-50 p-4" data-testid="p2-entry">
      <h3 className="text-sm font-bold text-gray-900">{SALES_UI.entryTitle[lang]}</h3>
      <p className="mt-1 text-xs text-gray-600">{SALES_UI.entryText[lang]}</p>
      <Link
        href={`/project/${projectId}/package`}
        className="mt-3 inline-block rounded-lg bg-brand-teal-800 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-teal-700"
      >
        {SALES_UI.entryCta[lang]}
      </Link>
    </div>
  );
}
