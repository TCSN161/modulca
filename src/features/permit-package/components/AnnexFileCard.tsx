"use client";

/**
 * The paper file of the open annex while packages are not on sale: likely route, public price
 * and a request without payment (a quote request, sent only when the person presses Send).
 * Renders nothing for a house. Mounted on the Finalize step and on the package page.
 */
import { useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useAnnexDossier } from "@/features/annex-calculator/useAnnexDossier";
import { DOSSIER_ROUTE, DOSSIER_TEXT as T, dossierPrice } from "@/features/annex-calculator/annexDossierText";
import { uiLocale } from "@/features/design/rules/uiText";
import QuoteRequest from "@/features/leads/components/QuoteRequest";
import { useMoney } from "@/i18n/useMoney";

export default function AnnexFileCard({ projectId, contentsLink = false }: { projectId: string; contentsLink?: boolean }) {
  const lang = uiLocale(useLocale());
  const { eur } = useMoney();
  const price = useAnnexDossier(projectId);
  const [open, setOpen] = useState(false);
  if (!price) return null;

  return (
    <section className="rounded-xl border border-brand-amber-500/40 bg-amber-50 p-5" data-testid="annex-file" data-route={price.route}>
      <h2 className="text-lg font-semibold text-brand-teal-800">{T.title[lang]}</h2>
      <p className="mt-2 text-xs text-gray-600">{T.likely[lang]}</p>
      <p className="text-xl font-bold text-brand-charcoal">{DOSSIER_ROUTE[price.route][lang]}</p>
      <p className="text-sm font-semibold text-brand-charcoal" data-testid="annex-file-price">{dossierPrice(price, lang, eur)}</p>
      <p className="mt-2 text-sm text-gray-700">{T.once[lang]} {T.notOnSale[lang]}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {!open && (
          <button type="button" onClick={() => setOpen(true)} className="min-h-[44px] rounded-lg bg-brand-teal-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-teal-700" data-testid="annex-file-request">
            {T.request[lang]}
          </button>
        )}
        {contentsLink && (
          <Link href={`/project/${projectId}/package`} className="inline-flex min-h-[44px] items-center rounded-lg border border-brand-teal-800 px-5 py-2.5 text-sm font-semibold text-brand-teal-800 hover:bg-white">
            {T.contents[lang]}
          </Link>
        )}
      </div>
      {open && <div className="mt-4"><QuoteRequest file={price} /></div>}
      <p className="mt-4 text-xs leading-relaxed text-gray-600">{T.disclaimer[lang]}</p>
    </section>
  );
}
