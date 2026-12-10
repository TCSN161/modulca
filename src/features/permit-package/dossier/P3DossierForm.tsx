"use client";

/**
 * 5.31b — the P3 (notification) part of the client dossier form: CNP, ID
 * document, domicile, contact, owner / proxy, intravilan, metropolitan zone,
 * plot area, UTR and a placeholder for the land-book extract. Shown only for
 * a P3 project (DossierForm `p3`). Every field is optional (blank = written
 * by hand on F-NOT_01); marked as personal data with the retention text and
 * a "clear personal data" button (data minimisation). Saved with the rest of
 * the dossier (storage.ts → projects.client_dossier, RLS own projects).
 */
import { useState } from "react";
import type { UiLocale } from "@/features/design/rules/uiText";
import { normalizeP3Part, p3Warnings, P3_PERSONAL_KEYS, type P3DossierPart } from "./p3";
import { P3_UI as T } from "./p3I18n";
import type { YesNo } from "./types";

const input =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-teal-700 focus:outline-none focus:ring-1 focus:ring-brand-teal-700";

type TextKey = "cnp" | "idSeries" | "idNumber" | "idIssuedBy" | "idIssuedOn" | "domicile" | "phone" | "email" | "utr" | "landBookExtractDate";

export default function P3DossierForm({ value, onChange, lang }: { value?: P3DossierPart; onChange: (v: P3DossierPart | undefined) => void; lang: UiLocale }) {
  // Raw draft (what is typed, spaces included); the dossier gets the cleaned part (empty fields dropped).
  const [v, setV] = useState<P3DossierPart>(() => value ?? {});

  const emit = (next: P3DossierPart) => { setV(next); onChange(normalizeP3Part(next)); };
  const set = (patch: Partial<Record<keyof P3DossierPart, unknown>>) => emit({ ...v, ...patch } as P3DossierPart);
  const warn = p3Warnings(normalizeP3Part(v));

  const text = (k: TextKey, label: string, o: { type?: string; autoComplete?: string; inputMode?: "numeric" | "email" | "tel"; wide?: boolean } = {}) => (
    <label className={`flex flex-col gap-1 ${o.wide ? "sm:col-span-2" : ""}`} key={k}>
      <span className="text-xs font-semibold text-gray-700">{label}</span>
      <input className={input} name={`p3-${k}`} type={o.type ?? "text"} autoComplete={o.autoComplete ?? "off"} inputMode={o.inputMode}
        value={(v[k] as string | undefined) ?? ""} onChange={(e) => set({ [k]: e.target.value })} />
    </label>
  );

  const yesNo = (k: "intravilan" | "metropolitan", label: string) => (
    <fieldset className="flex flex-col gap-1" key={k}>
      <legend className="text-xs font-semibold text-gray-700">{label}</legend>
      <div className="flex gap-4 pt-1">
        {(["yes", "no"] as YesNo[]).map((o) => (
          <label key={o} className="inline-flex items-center gap-1.5 text-sm">
            <input type="radio" name={`p3-${k}`} checked={v[k] === o} onChange={() => set({ [k]: o })} />
            {o === "yes" ? T.yes[lang] : T.no[lang]}
          </label>
        ))}
      </div>
    </fieldset>
  );

  const clearPersonal = () => {
    const next = { ...v } as Record<string, unknown>;
    for (const k of P3_PERSONAL_KEYS) delete next[k];
    emit(next as P3DossierPart);
  };

  return (
    <section className="mt-5 rounded-lg border border-amber-300 bg-amber-50/40 p-4" data-testid="p3-dossier">
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-bold text-brand-teal-800">{T.title[lang]}</h3>
        <span className="rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-900">{T.personalBadge[lang]}</span>
      </div>
      <p className="mt-1 text-xs text-gray-600">{T.intro[lang]}</p>
      <p className="mt-1 text-[11px] text-gray-500" data-testid="p3-retention">{T.retention[lang]}</p>

      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {text("cnp", T.cnp[lang], { inputMode: "numeric" })}
        <fieldset className="flex flex-col gap-1">
          <legend className="text-xs font-semibold text-gray-700">{T.ownerRole[lang]}</legend>
          <div className="flex flex-wrap gap-4 pt-1">
            {(["owner", "proxy"] as const).map((o) => (
              <label key={o} className="inline-flex items-center gap-1.5 text-sm">
                <input type="radio" name="p3-ownerRole" checked={v.ownerRole === o} onChange={() => set({ ownerRole: o })} />
                {T[o][lang]}
              </label>
            ))}
          </div>
        </fieldset>
        {warn.includes("cnp-invalid") && <p className="text-xs text-amber-700 sm:col-span-2">{T.cnpInvalid[lang]}</p>}

        <fieldset className="flex flex-col gap-1 sm:col-span-2">
          <legend className="text-xs font-semibold text-gray-700">{T.idType[lang]}</legend>
          <div className="flex gap-4 pt-1">
            {(["ci", "passport"] as const).map((o) => (
              <label key={o} className="inline-flex items-center gap-1.5 text-sm">
                <input type="radio" name="p3-idType" checked={v.idType === o} onChange={() => set({ idType: o })} />
                {T[o][lang]}
              </label>
            ))}
          </div>
        </fieldset>
        {text("idSeries", T.idSeries[lang])}
        {text("idNumber", T.idNumber[lang], { inputMode: "numeric" })}
        {text("idIssuedBy", T.idIssuedBy[lang])}
        {text("idIssuedOn", T.idIssuedOn[lang], { type: "date" })}
        {text("domicile", T.domicile[lang], { autoComplete: "street-address", wide: true })}
        {text("phone", T.phone[lang], { type: "tel", autoComplete: "tel", inputMode: "tel" })}
        {text("email", T.email[lang], { type: "email", autoComplete: "email", inputMode: "email" })}

        {yesNo("intravilan", T.intravilan[lang])}
        {yesNo("metropolitan", T.metropolitan[lang])}
        {warn.includes("extravilan") && <p className="text-xs text-red-700 sm:col-span-2">{T.extravilanWarn[lang]}</p>}
        {warn.includes("metropolitan") && <p className="text-xs text-red-700 sm:col-span-2">{T.metropolitanWarn[lang]}</p>}
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-gray-700">{T.plotAreaM2[lang]}</span>
          <input className={input} name="p3-plotAreaM2" type="number" min={0} step={1} inputMode="decimal"
            value={v.plotAreaM2 ?? ""} onChange={(e) => set({ plotAreaM2: e.target.value === "" ? undefined : Number(e.target.value) })} />
        </label>
        {text("utr", T.utr[lang])}
      </div>

      <fieldset className="mt-4 rounded-lg border border-dashed border-gray-300 p-3">
        <legend className="px-1 text-xs font-semibold text-gray-700">{T.extract[lang]}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {text("landBookExtractDate", T.extractDate[lang], { type: "date" })}
          <label className="flex flex-col gap-1">
            <input type="file" name="p3-extract" accept="application/pdf,image/*" disabled className="text-xs text-gray-400" aria-describedby="p3-extract-hint" />
            <span id="p3-extract-hint" className="text-[11px] text-gray-500">{T.extractUpload[lang]}</span>
          </label>
        </div>
      </fieldset>

      <div className="mt-3 flex items-center gap-3">
        <button type="button" onClick={clearPersonal} className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50">
          {T.clear[lang]}
        </button>
        <span className="text-[11px] text-gray-500">{T.clearHint[lang]}</span>
      </div>
    </section>
  );
}
