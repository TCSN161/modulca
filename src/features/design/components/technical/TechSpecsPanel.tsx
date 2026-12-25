"use client";

/**
 * 5.18 — Technical → Specifications, read from one data module
 * (`specs/moduleSpec.ts` + `specs/tierBuildUps.ts`). RO / EN / NL.
 * `compact` = the mobile sheet (dimensions + heights + structure only).
 */
import { useState } from "react";
import { useLocale } from "next-intl";
import type { ModuleConfig } from "../../store";
import { uiLocale } from "../../rules/uiText";
import type { LocalText } from "../../rules/types";
import {
  DIMENSION_ROWS, DRAFT_NOTE, HEIGHT_ROW_TEXT, HEIGHT_STACK_TEXT, HEIGHT_VARIANTS, STANDARD_ROWS, STRUCTURE_ROWS, fmtM, heightValue, mm,
} from "../../specs/moduleSpec";
import { gridPitchM, rowLength, wallMForTier } from "../../sharedWalls";
import { TIERS, tierBuildUp, totalMm, type Layer, type TierId } from "../../specs/tierBuildUps";
import { isTimberLined, wallLayers } from "../../specs/lining";

const UI = {
  title: { ro: "Specificații", en: "Specifications", nl: "Specificaties" },
  dims: { ro: "Dimensiuni modul", en: "Module dimensions", nl: "Moduleafmetingen" },
  heights: { ro: "Înălțimi", en: "Heights", nl: "Hoogtes" },
  current: { ro: "acest modul", en: "this module", nl: "deze module" },
  structure: { ro: "Structură", en: "Structure", nl: "Constructie" },
  finishes: { ro: "Finisaje", en: "Finishes", nl: "Afwerking" },
  floorFinish: { ro: "Pardoseală", en: "Floor", nl: "Vloer" },
  wallFinish: { ro: "Pereți", en: "Walls", nl: "Wanden" },
  buildUp: { ro: "Straturi pe nivel (R10)", en: "Build-up per tier (R10)", nl: "Opbouw per niveau (R10)" },
  afterMvp: { ro: "după MVP: doar informativ, nu e în geometria aplicației", en: "after the MVP: for information, not in the app geometry", nl: "na de MVP: ter informatie, niet in de app-geometrie" },
  wall: { ro: "Perete (interior → exterior)", en: "Wall (inside → outside)", nl: "Wand (binnen → buiten)" },
  floor: { ro: "Pardoseală (sus → jos)", en: "Floor (top → bottom)", nl: "Vloer (boven → onder)" },
  roof: { ro: "Acoperiș (interior → exterior)", en: "Roof (inside → outside)", nl: "Dak (binnen → buiten)" },
  total: { ro: "Total ≈", en: "Total ≈", nl: "Totaal ≈" },
  standards: { ro: "Norme", en: "Standards", nl: "Normen" },
  film: { ro: "folie", en: "film", nl: "folie" },
  tbd: { ro: "de stabilit", en: "to set", nl: "te bepalen" },
  estimate: { ro: "estimare", en: "estimate", nl: "schatting" },
  pitch: { ro: "Pas între module, perete {cm} cm", en: "Module pitch, {cm} cm wall", nl: "Moduleraster, wand {cm} cm" },
} satisfies Record<string, LocalText>;

type Lang = keyof LocalText;

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg bg-gray-50 p-3 space-y-2">
      <div className="text-[10px] font-bold text-gray-400 uppercase">{title}</div>
      {children}
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-3 text-xs text-gray-600">
      <span>{label}</span>
      <span className={`text-right ${strong ? "font-semibold text-gray-800" : "font-medium"}`}>{value}</span>
    </div>
  );
}

function LayerTable({ title, layers, u, lang }: { title: string; layers: Layer[]; u: number; lang: Lang }) {
  return (
    <div>
      <div className="flex justify-between text-[10px] font-semibold text-gray-500">
        <span>{title}</span>
        <span>U ≈ {u.toString().replace(".", lang === "en" ? "." : ",")} ({UI.estimate[lang]})</span>
      </div>
      <table className="w-full text-[11px]">
        <tbody>
          {layers.map((l, i) => (
            <tr key={i} className="border-b border-gray-100 last:border-0">
              <td className="py-0.5 pr-2 text-gray-600">{l.name[lang]}</td>
              <td className="py-0.5 text-right text-gray-600 font-medium whitespace-nowrap">
                {l.mm === null ? UI.tbd[lang] : l.mm === 0 ? UI.film[lang] : `${l.mm} mm`}
              </td>
            </tr>
          ))}
          <tr className="border-t border-gray-300">
            <td className="py-0.5 font-semibold text-gray-700">{UI.total[lang]}</td>
            <td className="py-0.5 text-right font-semibold text-gray-700">
              {layers.some((l) => l.mm === null) ? "> " : ""}{totalMm(layers)} mm
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

interface Props {
  module: ModuleConfig;
  floorLabel?: string;
  wallLabel?: string;
  tier?: TierId;
  onTierChange?: (t: TierId) => void;
  compact?: boolean;
}

/**
 * 5.36: the shared-wall pitch of the selected tier (25 cm → 2 750 mm, 30 cm →
 * 2 700 mm; one module stays 3.00 m). Information only: the app geometry
 * stays on 25 cm until a project stores its tier (TODO in sharedWalls.ts).
 */
function TierPitchRow({ tier, lang }: { tier: TierId; lang: Lang }) {
  const wallM = wallMForTier(tier);
  const value = `${mm(gridPitchM(wallM))} mm · 2 = ${fmtM(rowLength(2, wallM), lang)} m · 3 = ${fmtM(rowLength(3, wallM), lang)} m`;
  return (
    <div data-testid="tier-pitch">
      <Row label={UI.pitch[lang].replace("{cm}", String(Math.round(wallM * 100)))} value={value} />
    </div>
  );
}

export default function TechSpecsPanel({ module, floorLabel, wallLabel, tier: tierProp, onTierChange, compact }: Props) {
  const lang = uiLocale(useLocale());
  const [ownTier, setOwnTier] = useState<TierId>("T3");
  const tierId = tierProp ?? ownTier;
  const setTier = onTierChange ?? setOwnTier;
  const tier = tierBuildUp(tierId);
  const variant = module.heightVariant ?? "standard";

  return (
    <div className="space-y-4" data-testid="tech-specs">
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">{UI.title[lang]}</h3>
      <Box title={UI.dims[lang]}>
        {DIMENSION_ROWS.map((r) => <Row key={r.label.en} label={r.label[lang]} value={r.value(lang)} />)}
      </Box>

      <Box title={UI.heights[lang]}>
        {HEIGHT_VARIANTS.map((v) => (
          <Row
            key={v}
            label={`${HEIGHT_ROW_TEXT[v][lang]}${v === variant ? ` (${UI.current[lang]})` : ""}`}
            value={heightValue(v, lang)}
            strong={v === variant}
          />
        ))}
        <div className="text-[10px] text-gray-500" data-testid="height-stack">{HEIGHT_STACK_TEXT[lang]}</div>
      </Box>

      <Box title={UI.structure[lang]}>
        {STRUCTURE_ROWS.map((r) => (
          <div key={r.label.en} className="text-xs text-gray-600">
            <span className="font-medium text-gray-700">{r.label[lang]}:</span> {r.value[lang]}
          </div>
        ))}
      </Box>

      {!compact && (
        <>
          <Box title={UI.finishes[lang]}>
            <Row label={UI.floorFinish[lang]} value={floorLabel ?? module.floorFinish} />
            <Row label={UI.wallFinish[lang]} value={wallLabel ?? module.wallColor} />
          </Box>

          <Box title={UI.buildUp[lang]}>
            <div className="flex gap-0.5" role="radiogroup" aria-label={UI.buildUp[lang]}>
              {TIERS.map((t) => (
                <button
                  key={t.id}
                  role="radio"
                  aria-checked={t.id === tierId}
                  onClick={() => setTier(t.id)}
                  className={`flex-1 px-1 py-0.5 text-[10px] rounded font-medium transition-colors ${
                    t.id === tierId ? "bg-brand-amber-500 text-white" : "bg-gray-200 text-gray-500 hover:bg-gray-300"
                  }`}
                >
                  {t.id}
                </button>
              ))}
            </div>
            <div className="text-[10px] text-gray-500">{tier.use[lang]}</div>
            <TierPitchRow tier={tierId} lang={lang} />
            {tier.status === "after-mvp" && (
              <div className="text-[10px] font-semibold text-brand-amber-700" data-testid="tier-after-mvp">{UI.afterMvp[lang]}</div>
            )}
            <LayerTable title={UI.wall[lang]} layers={wallLayers(tierId, isTimberLined(module))} u={tier.u.wall} lang={lang} />
            <LayerTable title={UI.floor[lang]} layers={tier.floor} u={tier.u.floor} lang={lang} />
            <LayerTable title={UI.roof[lang]} layers={tier.roof} u={tier.u.roof} lang={lang} />
          </Box>

          <Box title={UI.standards[lang]}>
            {STANDARD_ROWS.map((s) => <div key={s.en} className="text-xs text-gray-600">{s[lang]}</div>)}
          </Box>
        </>
      )}

      <p className="text-[10px] italic text-brand-amber-700">{DRAFT_NOTE[lang]}</p>
    </div>
  );
}
