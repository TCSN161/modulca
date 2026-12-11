/**
 * 5.34 — "coming soon" card for the P3 / P4 package: the level, why it is not
 * P2, and the documents it will contain (documents.ts). No price, no checkout.
 */
import type { UiLocale } from "@/features/design/rules/uiText";
import { documentsFor } from "../documents";
import type { FoundationVariant } from "../types";
import { BLOCK_UI, type P2BlockReason } from "../sales/eligibility";
import { LEVEL_INTRO, SOON_UI } from "../sales/levelUi";

interface Props {
  level: "P3" | "P4";
  lang: UiLocale;
  foundation?: FoundationVariant;
  /** P2 hard blocks that explain why the project needs this level. */
  reasons: P2BlockReason[];
  /** The dossier form is shown above (sales open): invite to fill it in. */
  dossierShown?: boolean;
}

export default function PackageLevelSoon({ level, lang, foundation, reasons, dossierShown = false }: Props) {
  const docs = documentsFor(level, foundation);
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 space-y-4" data-testid="package-soon" data-level={level}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded bg-brand-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-800">{SOON_UI.badge[lang]}</span>
        <span className="text-xs font-semibold text-brand-teal-800">{level}</span>
      </div>
      <p className="text-sm text-gray-700">{LEVEL_INTRO[level][lang]}</p>
      <p className="text-sm text-gray-600">{SOON_UI.text[lang]}{dossierShown && ` ${SOON_UI.dossierHint[lang]}`}</p>

      {reasons.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-gray-800">{SOON_UI.why[lang]}</h2>
          <ul className="mt-1 list-disc pl-5 text-sm text-gray-600 space-y-1">
            {reasons.map((r) => <li key={r}>{BLOCK_UI[r][lang]}</li>)}
          </ul>
        </div>
      )}

      <div>
        <h2 className="text-sm font-bold text-gray-800">{SOON_UI.contains[lang]}</h2>
        <ul className="mt-1 grid gap-x-6 gap-y-1 pl-5 text-sm text-gray-600 list-disc sm:grid-cols-2" data-testid="package-soon-docs">
          {docs.map((d) => <li key={d.id}>{d.title[lang]}</li>)}
        </ul>
      </div>

      <p className="text-xs text-gray-500">{SOON_UI.lowerHint[lang]}</p>
    </section>
  );
}
