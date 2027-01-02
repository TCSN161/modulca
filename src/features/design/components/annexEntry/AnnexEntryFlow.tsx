"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { uiLocale } from "../../rules/uiText";
import { SOON_TEXT, type AnnexKind } from "../../annex/annexTypes";
import { HEIGHT_ORDER, HEIGHT_TEXT, heightTitle, recommendTaller, recommendText, type HeightVariant } from "../../annex/moduleHeight";
import { presetText } from "../../layouts";
import {
  ANNEX_ENTRY_TYPES,
  allowedHeights,
  annexPresets,
  isAnnexStartable,
  placedModuleCount,
  startAnnexProject,
} from "../../annex/annexStart";
import { ANNEX_ENTRY_TEXT as T, HEIGHT_PLAIN, fill } from "../../annex/annexEntryText";
import { CATALOG_TEXT, routeLine } from "../../annex/annexCatalogText";
import { annexDossier } from "@/features/annex-calculator/annexDossier";
import { DOSSIER_ROUTE, dossierPrice } from "@/features/annex-calculator/annexDossierText";
import { findStartModel, startUseProject, type StartModel } from "@/features/guest-project/startUse";
import { PresetPlanImage } from "@/shared/components/PresetPlanImage";
import { useMoney } from "@/i18n/useMoney";
import PresetPlanThumb from "./PresetPlanThumb";
import GuestEntryNote from "@/features/guest-project/components/GuestEntryNote";
import { GUEST_SCOPE } from "@/shared/lib/projectScope";

type Step = 1 | 2 | 3;

/** Papers and file price of one choice. A shed and a workshop share a room type but not the papers. */
function paperLines(roomType: string, height: HeightVariant, presetId?: string) {
  const one = (layoutPreset?: string) => annexDossier([{ row: 0, col: 0, moduleType: roomType, heightVariant: height, layoutPreset }])!;
  if (roomType !== "workshop" || presetId) return [{ label: null, price: one(presetId) }];
  return [{ label: T.shed, price: one("garden-shed") }, { label: T.workshop, price: one() }];
}

/** The same for a ready model of one or more modules. */
const modelPapers = (model: StartModel, heightVariant: HeightVariant) =>
  [{ label: null, price: annexDossier(model.cells.map(({ row, col, moduleType, layoutPreset }) => ({ row, col, moduleType: moduleType!, layoutPreset, heightVariant })))! }];

/**
 * 5.17 — "Vreau o anexă": annex type → module height → furnished preset,
 * then the module is placed automatically and the user lands in the normal
 * design flow (Design step). Shown from the Choose step (and /project/new).
 */
export default function AnnexEntryFlow({ projectId, onBack }: { projectId: string; onBack: () => void }) {
  const router = useRouter();
  const lang = uiLocale(useLocale());
  const [step, setStep] = useState<Step>(1);
  const [kind, setKind] = useState<AnnexKind | null>(null);
  const [height, setHeight] = useState<HeightVariant | null>(null); // nothing chosen for the person: the height decides the papers
  const { eur } = useMoney();
  const [presetId, setPresetId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  // read once: the stores hold this project's data when the Choose step renders
  const [existing] = useState(() => placedModuleCount());

  // each step starts from its title (on a phone step 2 opened in the middle)
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
    if (window.scrollY > 0) window.scrollTo(0, 0);
  }, [step]);

  const annex = ANNEX_ENTRY_TYPES.find((a) => a.kind === kind) ?? null;
  const presets = useMemo(() => (annex ? annexPresets(annex) : []), [annex]);

  /** A type without layouts of its own opens one ready model; its card is already chosen. */
  const model = useMemo(() => findStartModel(annex?.model), [annex]);

  const pickType = (k: AnnexKind) => {
    setKind(k);
    setHeight(null);
    setPresetId(null);
    setStep(2);
  };

  const create = () => {
    if (model && height) {
      setStarting(true);
      startUseProject({ ...model, height });
      router.push(`/project/${projectId}/design`);
      return;
    }
    if (!annex?.roomType || !height || !presetId) return;
    setStarting(true);
    startAnnexProject({ roomType: annex.roomType, height, presetId });
    router.push(`/project/${projectId}/design`);
  };

  const back = () => (step === 1 ? onBack() : setStep((step - 1) as Step));

  return (
    <div ref={scroller} className="flex-1 overflow-y-auto bg-brand-bone-100 p-6 md:p-8" data-testid="annex-entry">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <button type="button" onClick={back} className="text-sm text-brand-teal-800 hover:underline">
            ← {T.back[lang]}
          </button>
          <span className="label-caps">{fill(T.stepOf[lang], step)}</span>
        </div>

        {step === 1 && (
          <section>
            <h1 className="mb-1 text-2xl font-bold tracking-heading text-brand-charcoal">{T.typeTitle[lang]}</h1>
            <p className="mb-1 text-sm text-brand-gray">{T.typeSubtitle[lang]}</p>
            <p className="mb-6 text-xs text-brand-gray">{CATALOG_TEXT.assumption[lang]}</p>
            {projectId === GUEST_SCOPE && <GuestEntryNote started={existing > 0} />}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3" role="list">
              {ANNEX_ENTRY_TYPES.map((a) => {
                const ok = isAnnexStartable(a);
                return (
                  <button
                    key={a.kind}
                    type="button"
                    role="listitem"
                    disabled={!ok}
                    data-testid={`annex-type-${a.kind}`}
                    onClick={() => pickType(a.kind)}
                    className={`rounded-[12px] border bg-white p-4 text-left shadow-card transition-all ${
                      ok ? "border-brand-bone-300 hover:border-brand-olive-400 hover:shadow-subtle" : "cursor-not-allowed border-dashed border-brand-bone-300 opacity-60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-brand-charcoal">{a.label[lang]}</span>
                      {!ok && (
                        <span className="rounded bg-brand-bone-200 px-1.5 py-0.5 text-[11px] font-semibold uppercase text-brand-gray">
                          {SOON_TEXT[lang]}
                        </span>
                      )}
                    </div>
                    {ok && !a.model && (
                      <div className="mt-1 text-[11px] text-brand-gray">
                        {fill(T.presetCount[lang], annexPresets(a).length)}
                      </div>
                    )}
                    {a.likelyRoute && (
                      <p className={`mt-1 text-[11px] font-medium ${a.likelyRoute.sure ? "text-brand-teal-800" : "text-amber-700"}`} data-testid={`annex-route-${a.kind}`}>
                        {routeLine(a, lang)}
                      </p>
                    )}
                    {a.note && <p className="mt-2 text-[11px] leading-snug text-brand-gray">{a.note[lang]}</p>}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {step === 2 && annex && (
          <section>
            <h1 className="mb-1 text-2xl font-bold tracking-heading text-brand-charcoal">{T.heightTitle[lang]}</h1>
            <p className="mb-6 text-sm text-brand-gray">{annex.label[lang]}. {T.heightSubtitle[lang]}</p>
            <div className="space-y-2" role="radiogroup" aria-label={HEIGHT_TEXT.label[lang]}>
              {HEIGHT_ORDER.map((v) => {
                const ok = allowedHeights(annex).includes(v);
                const rec = !!height && recommendTaller(height, allowedHeights(annex)) === v;
                return (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={height === v}
                    disabled={!ok}
                    data-testid={`annex-height-${v}`}
                    onClick={() => setHeight(v)}
                    className={`flex w-full flex-col gap-2 rounded-[12px] border-2 px-4 py-3 text-left text-sm transition-all sm:flex-row sm:items-center sm:justify-between sm:gap-6 ${
                      height === v ? "border-brand-amber-500 bg-brand-amber-50 text-brand-teal-800" : "border-brand-bone-300 bg-white text-brand-charcoal"
                    } ${ok ? "hover:border-brand-olive-400" : "cursor-not-allowed opacity-50"}`}
                  >
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2 text-base font-bold">
                        {height === v && <span aria-hidden className="text-brand-amber-600">✓</span>}
                        {heightTitle(v, lang)}
                        {rec && <span className="rounded bg-brand-teal-800 px-2 py-0.5 text-[11px] font-semibold text-white">{HEIGHT_TEXT.recommended[lang]}</span>}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-brand-gray">{HEIGHT_PLAIN[v][lang]}</span>
                      {!ok && <span className="mt-0.5 block text-xs text-amber-700">{T.lowNotAllowed[lang]}</span>}
                    </span>
                    {ok && (annex.roomType || model) && (
                      <span className="shrink-0 space-y-1 sm:max-w-[45%] sm:text-right" data-testid={`annex-height-papers-${v}`}>
                        {(model ? modelPapers(model, v) : paperLines(annex.roomType!, v)).map((l) => (
                          <span key={l.label?.en ?? "one"} className="block text-xs">
                            <span className="block font-semibold text-brand-teal-800">{l.label && `${l.label[lang]}: `}{DOSSIER_ROUTE[l.price.route][lang]}</span>
                            <span className="block text-brand-gray">{dossierPrice(l.price, lang, eur)}</span>
                          </span>
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {(() => {
              const next = height ? recommendTaller(height, allowedHeights(annex)) : undefined;
              return next ? <p className="mt-3 text-xs font-semibold text-brand-teal-800" data-testid="annex-entry-recommend">{recommendText(next)[lang]}</p> : null;
            })()}
            <p className="mt-3 text-xs leading-relaxed text-brand-gray" data-testid="annex-price-note">{T.heightPriceNote[lang]}</p>
            <details className="mt-3 text-xs text-brand-gray">
              <summary className="cursor-pointer py-2 font-semibold text-brand-teal-800">{T.heightRules[lang]}</summary>
              <p className="leading-relaxed" data-testid="annex-entry-low-note">{HEIGHT_TEXT.note[lang]}</p>
            </details>
            <div className="mt-6 flex items-center justify-end gap-4">
              {!height && <span className="text-xs text-brand-gray">{T.heightPick[lang]}</span>}
              <button type="button" onClick={() => setStep(3)} disabled={!height} className="btn-primary shrink-0 px-6 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50" data-testid="annex-height-next">
                {T.next[lang]} →
              </button>
            </div>
          </section>
        )}

        {step === 3 && annex && height && (
          <section>
            <h1 className="mb-1 text-2xl font-bold tracking-heading text-brand-charcoal">{(model ? T.modelTitle : T.presetTitle)[lang]}</h1>
            <p className="mb-6 text-sm text-brand-gray">
              {annex.label[lang]} · {heightTitle(height, lang)}. {(model ? T.modelSubtitle : T.presetSubtitle)[lang]}
            </p>
            {model && (
              <figure className="max-w-xl overflow-hidden rounded-[12px] border-2 border-brand-amber-500 bg-white" data-testid="annex-model">
                <PresetPlanImage id={model.plan} alt={annex.label[lang]} />
                <figcaption className="px-4 py-3 text-sm text-brand-charcoal">{fill(T.modelSize[lang], model.cells.length)}</figcaption>
              </figure>
            )}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2" role="radiogroup" aria-label={T.presetTitle[lang]} hidden={!!model}>
              {presets.map((p) => {
                const txt = presetText(p, lang);
                const on = presetId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    data-testid={`annex-preset-${p.id}`}
                    onClick={() => setPresetId(p.id)}
                    className={`flex items-start gap-3 rounded-[12px] border-2 bg-white p-3 text-left transition-all ${
                      on ? "border-brand-amber-500 bg-brand-amber-50" : "border-brand-bone-300 hover:border-brand-olive-400"
                    }`}
                  >
                    <PresetPlanThumb preset={p} />
                    <span>
                      <span className="block text-sm font-bold text-brand-teal-800">
                        {txt.name}
                        {p.tier === "premium" && (
                          <span className="ml-2 rounded bg-brand-amber-100 px-1.5 py-0.5 text-[11px] font-bold uppercase text-brand-amber-700">Premium</span>
                        )}
                      </span>
                      <span className="mt-1 block text-xs leading-snug text-brand-gray">{txt.about}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {existing > 0 && (
              <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800" role="note" data-testid="annex-replace-warn">
                {fill(T.replaceWarn[lang], existing)}
              </p>
            )}
            {(model ? modelPapers(model, height) : presetId && annex.roomType ? paperLines(annex.roomType, height, presetId) : []).map((l) => (
              <p key="papers" className="mt-4 text-sm text-brand-charcoal" data-testid="annex-papers">
                <strong className="text-brand-teal-800">{DOSSIER_ROUTE[l.price.route][lang]}</strong> · {dossierPrice(l.price, lang, eur)}
              </p>
            ))}
            <p className="mt-4 text-xs text-brand-gray">{T.afterNote[lang]}</p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={create}
                disabled={(!presetId && !model) || starting}
                className="btn-primary px-6 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                data-testid="annex-create"
              >
                {T.start[lang]} →
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
