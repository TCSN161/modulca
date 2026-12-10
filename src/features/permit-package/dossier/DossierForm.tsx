"use client";

/**
 * 5.24 — the P2 client dossier form (A). Controlled by the parent so the
 * package page can recheck eligibility live; saving goes through storage.ts.
 */
import { useState } from "react";
import type { UiLocale } from "@/features/design/rules/uiText";
import { DOSSIER_FIELD_UI, DOSSIER_UI } from "./i18n";
import { saveDossier, type DossierSource } from "./storage";
import { missingFields, type P2Dossier, type YesNo } from "./types";
import SiteChecklistForm from "./SiteChecklistForm";
import SitePlanForm from "./SitePlanForm";
import P3DossierForm from "./P3DossierForm";

type TextField = "fullName" | "siteAddress" | "locality" | "county" | "cadastralNo" | "landBookNo";

const input =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-teal-700 focus:outline-none focus:ring-1 focus:ring-brand-teal-700";

export default function DossierForm({
  projectId,
  value,
  onChange,
  lang,
  onSaved,
  sunk = false,
  p3 = false,
}: {
  projectId: string;
  value: P2Dossier;
  onChange: (d: P2Dossier) => void;
  lang: UiLocale;
  onSaved?: (d: P2Dossier) => void;
  /** 5.28: the project uses the sunk low module → the R11 §5 site checklist is asked. */
  sunk?: boolean;
  /** 5.31b: P3 project (medium / tall module, > 20 m² or a foundation) → the notification part (F-NOT_01 personal data) is asked. */
  p3?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<DossierSource | "error" | null>(null);
  const missing = missingFields(value);

  const set = <K extends keyof P2Dossier>(k: K, v: P2Dossier[K]) => {
    setStatus(null);
    onChange({ ...value, [k]: v });
  };

  const text = (k: TextField, autoComplete?: string) => {
    const ui = DOSSIER_FIELD_UI[k];
    return (
      <label className="flex flex-col gap-1" key={k}>
        <span className="text-xs font-semibold text-gray-700">{ui.label[lang]}</span>
        <input
          className={input}
          name={k}
          autoComplete={autoComplete ?? "off"}
          value={value[k] ?? ""}
          onChange={(e) => set(k, e.target.value)}
        />
        {ui.hint && <span className="text-[11px] text-gray-500">{ui.hint[lang]}</span>}
      </label>
    );
  };

  const yesNo = (k: "rural" | "outsideProtected") => {
    const ui = DOSSIER_FIELD_UI[k];
    return (
      <fieldset className="flex flex-col gap-1" key={k}>
        <legend className="text-xs font-semibold text-gray-700">{ui.label[lang]}</legend>
        <div className="flex gap-4 pt-1">
          {(["yes", "no"] as YesNo[]).map((v) => (
            <label key={v} className="inline-flex items-center gap-1.5 text-sm">
              <input type="radio" name={k} value={v} checked={value[k] === v} onChange={() => set(k, v)} />
              {v === "yes" ? DOSSIER_UI.yes[lang] : DOSSIER_UI.no[lang]}
            </label>
          ))}
        </div>
        {ui.hint && <span className="text-[11px] text-gray-500">{ui.hint[lang]}</span>}
      </fieldset>
    );
  };

  const onSave = async () => {
    setBusy(true);
    try {
      const where = await saveDossier(projectId, value);
      setStatus(where);
      onSaved?.(value);
    } catch (err) {
      console.error("[P2 dossier] save failed", err);
      setStatus("error");
    } finally {
      setBusy(false);
    }
  };

  const area = DOSSIER_FIELD_UI.otherAnnexesM2;
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5" data-testid="p2-dossier">
      <h2 className="text-base font-bold text-brand-teal-800">{DOSSIER_UI.title[lang]}</h2>
      <p className="mt-1 text-xs text-gray-600">{DOSSIER_UI.intro[lang]}</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">{text("fullName", "name")}</div>
        <div className="sm:col-span-2">{text("siteAddress", "street-address")}</div>
        {text("locality")}
        {text("county")}
        {text("cadastralNo")}
        {text("landBookNo")}
        {yesNo("rural")}
        {yesNo("outsideProtected")}
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-gray-700">{area.label[lang]}</span>
          <input
            className={input}
            name="otherAnnexesM2"
            type="number"
            min={0}
            step={0.5}
            inputMode="decimal"
            value={value.otherAnnexesM2 ?? ""}
            onChange={(e) => set("otherAnnexesM2", e.target.value === "" ? null : Math.max(0, Number(e.target.value)))}
          />
          {area.hint && <span className="text-[11px] text-gray-500">{area.hint[lang]}</span>}
        </label>
      </div>

      <SitePlanForm value={value.sitePlan} onChange={(v) => set("sitePlan", v)} lang={lang} />

      {p3 && <P3DossierForm value={value.p3} onChange={(v) => set("p3", v)} lang={lang} />}

      {sunk && <SiteChecklistForm value={value.siteChecks ?? {}} onChange={(a) => set("siteChecks", a)} lang={lang} />}

      <p className="mt-3 text-[11px] text-gray-500">{DOSSIER_UI.photosLater[lang]}</p>
      <p className="text-[11px] text-gray-500">{DOSSIER_UI.privacy[lang]}</p>

      {missing.length > 0 && (
        <p className="mt-3 text-xs text-amber-700">
          {DOSSIER_UI.missing[lang]} {missing.map((f) => DOSSIER_FIELD_UI[f].label[lang]).join(" · ")}
        </p>
      )}

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={onSave}
          disabled={busy}
          className="rounded-lg bg-brand-teal-800 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-teal-700 disabled:opacity-50"
        >
          {busy ? DOSSIER_UI.saving[lang] : DOSSIER_UI.save[lang]}
        </button>
        {status === "cloud" && <span className="text-xs text-green-700">{DOSSIER_UI.savedCloud[lang]}</span>}
        {status === "local" && <span className="text-xs text-green-700">{DOSSIER_UI.savedLocal[lang]}</span>}
        {status === "error" && <span className="text-xs text-red-700">{DOSSIER_UI.saveFailed[lang]}</span>}
      </div>
    </section>
  );
}
