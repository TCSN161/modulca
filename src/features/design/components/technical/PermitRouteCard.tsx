"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useDesignStats } from "../../store";
import {
  checkPermitRoute,
  type Levels,
  type PermitRoute,
  type RouteInputs,
  type Setting,
} from "../../permits/route";

/**
 * PT-3 — "probable route" card at the top of the permit tracker.
 * The area defaults to the design's gross area (useDesignStats, a selector:
 * never getState()/getStats() in render — ST20 hydration rule).
 */

const ROUTE_STYLE: Record<PermitRoute, string> = {
  ac: "border-sky-200 bg-sky-50 text-sky-900",
  notification: "border-emerald-200 bg-emerald-50 text-emerald-900",
  none: "border-emerald-200 bg-emerald-50 text-emerald-900",
  unknown: "border-gray-200 bg-gray-50 text-gray-700",
};

const LEVELS: Levels[] = ["P", "D+P", "P+M", "P+1", "P+2+"];
const SETTINGS: Setting[] = ["rural-intravilan", "urban", "extravilan"];

type BoolKey = "basement" | "protectedZone" | "metropolitanZone" | "annexLightweight";

export default function PermitRouteCard({
  inputs,
  onChange,
}: {
  inputs: Partial<RouteInputs>;
  onChange: (next: Partial<RouteInputs>) => void;
}) {
  const t = useTranslations("permitRoute");
  const { totalArea } = useDesignStats();
  const [editing, setEditing] = useState(false);

  // the design's area until the user types their own
  const effective: Partial<RouteInputs> = {
    kind: "house",
    ...(totalArea > 0 ? { grossAreaM2: totalArea } : {}),
    ...inputs,
  };
  const result = checkPermitRoute(effective);
  const set = (patch: Partial<RouteInputs>) => onChange({ ...inputs, ...patch });

  const selectCls =
    "w-full rounded-md border border-gray-200 bg-white px-2 py-1 text-[11px] focus:border-brand-amber-500 focus:outline-none";
  const label = (k: keyof RouteInputs) => (
    <span className="mb-0.5 block text-[10px] font-semibold text-gray-500">{t(`fields.${k}`)}</span>
  );
  const boolSelect = (k: BoolKey) => (
    <label className="block">
      {label(k)}
      <select
        aria-label={t(`fields.${k}`)}
        className={selectCls}
        value={effective[k] === undefined ? "" : effective[k] ? "yes" : "no"}
        onChange={(e) => set({ [k]: e.target.value === "" ? undefined : e.target.value === "yes" })}
      >
        <option value="">{t("options.unset")}</option>
        <option value="yes">{t("options.yes")}</option>
        <option value="no">{t("options.no")}</option>
      </select>
    </label>
  );
  const numberInput = (k: "grossAreaM2" | "annexHeightM", step: number) => (
    <label className="block">
      {label(k)}
      <input
        aria-label={t(`fields.${k}`)}
        type="number"
        min={0}
        step={step}
        className={selectCls}
        value={effective[k] ?? ""}
        onChange={(e) => set({ [k]: e.target.value === "" ? undefined : Number(e.target.value) })}
      />
    </label>
  );

  return (
    <div className={`mt-3 rounded-lg border p-3 ${ROUTE_STYLE[result.route]}`} data-testid="permit-route-card">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[10px] font-bold uppercase opacity-70">{t("title")}</div>
          <div className="text-sm font-bold" data-testid="permit-route">{t(`route.${result.route}`)}</div>
        </div>
        <button
          type="button"
          onClick={() => setEditing(!editing)}
          className="shrink-0 rounded-md border border-black/10 bg-white/70 px-2 py-1 text-[10px] font-semibold hover:bg-white"
        >
          {editing ? t("hide") : t("edit")}
        </button>
      </div>

      {result.reasons.length > 0 && (
        <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[11px]">
          {result.reasons.map((r) => <li key={r}>{t(`reason.${r}`)}</li>)}
        </ul>
      )}
      {result.missing.length > 0 && (
        <p className="mt-1.5 text-[11px]">
          {t("missing", { fields: result.missing.map((k) => t(`fields.${k}`)).join(" · ") })}
        </p>
      )}
      <p className="mt-1.5 text-[10px] opacity-80">{t("articles", { list: result.articles.join(" · ") })}</p>
      <ul className="mt-1 space-y-0.5 text-[10px] opacity-80">
        {result.notes.map((n) => <li key={n}>• {t(`note.${n}`)}</li>)}
      </ul>

      {editing && (
        <div className="mt-2 grid grid-cols-2 gap-2 border-t border-black/10 pt-2 text-gray-800">
          <label className="col-span-2 block">
            {label("kind")}
            <select
              aria-label={t("fields.kind")}
              className={selectCls}
              value={effective.kind}
              onChange={(e) => set({ kind: e.target.value as RouteInputs["kind"] })}
            >
              <option value="house">{t("options.house")}</option>
              <option value="annex">{t("options.annex")}</option>
            </select>
          </label>
          <label className="col-span-2 block">
            {label("setting")}
            <select
              aria-label={t("fields.setting")}
              className={selectCls}
              value={effective.setting ?? ""}
              onChange={(e) => set({ setting: (e.target.value || undefined) as Setting | undefined })}
            >
              <option value="">{t("options.unset")}</option>
              {SETTINGS.map((s) => <option key={s} value={s}>{t(`options.${s}`)}</option>)}
            </select>
          </label>
          {effective.kind === "house" && (
            <>
              <label className="block">
                {label("levels")}
                <select
                  aria-label={t("fields.levels")}
                  className={selectCls}
                  value={effective.levels ?? ""}
                  onChange={(e) => set({ levels: (e.target.value || undefined) as Levels | undefined })}
                >
                  <option value="">{t("options.unset")}</option>
                  {LEVELS.map((l) => <option key={l} value={l}>{t(`options.${l}`)}</option>)}
                </select>
              </label>
              {boolSelect("basement")}
            </>
          )}
          <div className="block">
            {numberInput("grossAreaM2", 1)}
            {totalArea > 0 && (
              <span className="mt-0.5 block text-[9px] text-gray-500">{t("areaFromDesign", { area: totalArea })}</span>
            )}
          </div>
          {effective.kind === "annex" && numberInput("annexHeightM", 0.1)}
          {boolSelect("protectedZone")}
          {boolSelect("metropolitanZone")}
          {effective.kind === "annex" && <div className="col-span-2">{boolSelect("annexLightweight")}</div>}
        </div>
      )}
    </div>
  );
}
