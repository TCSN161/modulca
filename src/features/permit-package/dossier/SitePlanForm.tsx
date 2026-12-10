"use client";

/**
 * 5.30 — site-plan part of the P2 dossier: plot (rectangle or polygon),
 * street side, existing house and annex position. Every field is optional;
 * the draft keeps what the client typed and the dossier gets only complete,
 * normalised groups (sitePlan.ts normalizeSitePlan).
 */
import { useState } from "react";
import type { UiLocale } from "@/features/design/rules/uiText";
import type { Facing } from "@/features/design/layouts";
import { formatPoints, normalizeSitePlan, parsePoints, type SitePlanInput } from "../sitePlan";
import { SITE_PLAN_UI as T } from "./sitePlanI18n";

const input =
  "w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:border-brand-teal-700 focus:outline-none focus:ring-1 focus:ring-brand-teal-700";

type Draft = Record<"pw" | "pd" | "pts" | "hx" | "hy" | "hw" | "hd" | "ax" | "ay", string> & { mode: "rect" | "polygon"; street: Facing };

const s = (v?: number) => (v === undefined ? "" : String(v));

function toDraft(v?: SitePlanInput): Draft {
  const plot = v?.plot;
  const poly = plot && "points" in plot ? plot.points : null;
  const rect = plot && !("points" in plot) ? plot : null;
  return {
    mode: poly ? "polygon" : "rect",
    pw: s(rect?.widthM), pd: s(rect?.depthM), pts: poly ? formatPoints(poly) : "",
    street: v?.streetSide ?? "south",
    hx: s(v?.house?.x), hy: s(v?.house?.y), hw: s(v?.house?.w), hd: s(v?.house?.d),
    ax: s(v?.annex?.x), ay: s(v?.annex?.y),
  };
}

function fromDraft(d: Draft): SitePlanInput | undefined {
  return normalizeSitePlan({
    plot: d.mode === "polygon" ? { points: parsePoints(d.pts) } : { widthM: d.pw, depthM: d.pd },
    streetSide: d.street,
    house: { x: d.hx, y: d.hy, w: d.hw, d: d.hd },
    annex: { x: d.ax, y: d.ay },
  });
}

export default function SitePlanForm({ value, onChange, lang }: { value?: SitePlanInput; onChange: (v: SitePlanInput | undefined) => void; lang: UiLocale }) {
  const [d, setD] = useState<Draft>(() => toDraft(value));
  const set = (patch: Partial<Draft>) => {
    const next = { ...d, ...patch };
    setD(next);
    onChange(fromDraft(next));
  };
  const num = (k: keyof Draft, label: string) => (
    <label className="flex flex-col gap-0.5" key={k}>
      <span className="text-[11px] text-gray-600">{label}</span>
      <input className={input} name={`site-${k}`} type="number" step={0.1} inputMode="decimal" value={d[k]} onChange={(e) => set({ [k]: e.target.value })} />
    </label>
  );
  return (
    <details className="mt-5 rounded-lg border border-gray-200 p-4" data-testid="p2-site-plan" open={!!value}>
      <summary className="cursor-pointer text-sm font-bold text-brand-teal-800">{T.title[lang]}</summary>
      <p className="mt-2 text-xs text-gray-600">{T.intro[lang]}</p>
      <p className="mt-1 text-[11px] text-gray-500">{T.axes[lang]}</p>

      <fieldset className="mt-3">
        <legend className="text-xs font-semibold text-gray-700">{T.plot[lang]}</legend>
        <div className="flex gap-4 pt-1">
          {(["rect", "polygon"] as const).map((m) => (
            <label key={m} className="inline-flex items-center gap-1.5 text-sm">
              <input type="radio" name="site-plot-mode" checked={d.mode === m} onChange={() => set({ mode: m })} />
              {m === "rect" ? T.rect[lang] : T.polygon[lang]}
            </label>
          ))}
        </div>
        {d.mode === "rect" ? (
          <div className="mt-2 grid grid-cols-2 gap-3">{num("pw", T.width[lang])}{num("pd", T.depth[lang])}</div>
        ) : (
          <label className="mt-2 flex flex-col gap-0.5">
            <span className="text-[11px] text-gray-600">{T.points[lang]}</span>
            <input className={input} name="site-pts" value={d.pts} onChange={(e) => set({ pts: e.target.value })} />
            <span className="text-[11px] text-gray-500">{T.pointsHint[lang]}</span>
          </label>
        )}
      </fieldset>

      <label className="mt-3 flex flex-col gap-0.5 sm:w-1/2">
        <span className="text-xs font-semibold text-gray-700">{T.street[lang]}</span>
        <select className={input} name="site-street" value={d.street} onChange={(e) => set({ street: e.target.value as Facing })}>
          {(["south", "north", "east", "west"] as Facing[]).map((f) => <option key={f} value={f}>{T[f][lang]}</option>)}
        </select>
      </label>

      <fieldset className="mt-3">
        <legend className="text-xs font-semibold text-gray-700">{T.house[lang]}</legend>
        <div className="mt-1 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {num("hx", T.x[lang])}{num("hy", T.y[lang])}{num("hw", T.w[lang])}{num("hd", T.d[lang])}
        </div>
      </fieldset>

      <fieldset className="mt-3">
        <legend className="text-xs font-semibold text-gray-700">{T.annex[lang]}</legend>
        <div className="mt-1 grid grid-cols-2 gap-3 sm:w-1/2">{num("ax", T.x[lang])}{num("ay", T.y[lang])}</div>
        <span className="text-[11px] text-gray-500">{T.annexHint[lang]}</span>
      </fieldset>
    </details>
  );
}
