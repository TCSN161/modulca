"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useDataText } from "@/i18n/useDataText";
import { useModuleText } from "@/i18n/useModuleText";
import { useSearchParams } from "next/navigation";
import Toolbar from "./Toolbar";
import ModulePalette from "./ModulePalette";
import AddressSearch from "./AddressSearch";
import StepNav from "@/features/design/components/shared/StepNav";
import MobileStepFooter from "@/features/design/components/shared/MobileStepFooter";
import { useLandStore } from "../store";
import type { GridCell } from "../store";
import { MODULE_TYPES } from "@/shared/types";
import { useAuthStore } from "@/features/auth/store";
import { getTierConfig } from "@/features/auth/types";
import { AuthNav } from "@/features/auth/components/AuthNav";
import { useProjectId } from "@/shared/hooks/useProjectId";
import { useQuizStore } from "@/features/quiz/store";
import { builtAreaM2 } from "@/features/design/sharedWalls";

/* ------------------------------------------------------------------ */
/*  Predefined building layouts                                        */
/* ------------------------------------------------------------------ */

// Names and descriptions: messages `quickPresets.<id>`
interface PresetLayout {
  id: string;
  icon: string;
  modules: number;
  area: string;
  cells: GridCell[];
}

const PRESET_LAYOUTS: PresetLayout[] = [
  {
    id: "studio",
    icon: "🏠",
    modules: 2,
    area: "18m²",
    cells: [
      { row: 0, col: 0, moduleType: "living" },
      { row: 0, col: 1, moduleType: "bathroom" },
    ],
  },
  {
    id: "small-house",
    icon: "🏡",
    modules: 4,
    area: "36m²",
    cells: [
      { row: 0, col: 0, moduleType: "bedroom" },
      { row: 0, col: 1, moduleType: "bathroom" },
      { row: 1, col: 0, moduleType: "living" },
      { row: 1, col: 1, moduleType: "kitchen" },
    ],
  },
  {
    id: "family-home",
    icon: "🏘️",
    modules: 6,
    area: "54m²",
    cells: [
      { row: 0, col: 0, moduleType: "bedroom" },
      { row: 0, col: 1, moduleType: "bedroom" },
      { row: 0, col: 2, moduleType: "bathroom" },
      { row: 1, col: 0, moduleType: "living" },
      { row: 1, col: 1, moduleType: "kitchen" },
      { row: 1, col: 2, moduleType: "storage" },
    ],
  },
  {
    id: "large-home",
    icon: "🏛️",
    modules: 9,
    area: "81m²",
    cells: [
      { row: 0, col: 0, moduleType: "bedroom" },
      { row: 0, col: 1, moduleType: "bedroom" },
      { row: 0, col: 2, moduleType: "bedroom" },
      { row: 1, col: 0, moduleType: "bathroom" },
      { row: 1, col: 1, moduleType: "living" },
      { row: 1, col: 2, moduleType: "bathroom" },
      { row: 2, col: 0, moduleType: "office" },
      { row: 2, col: 1, moduleType: "kitchen" },
      { row: 2, col: 2, moduleType: "storage" },
    ],
  },
  {
    id: "villa",
    icon: "🏰",
    modules: 12,
    area: "108m²",
    cells: [
      { row: 0, col: 0, moduleType: "bedroom" },
      { row: 0, col: 1, moduleType: "bedroom" },
      { row: 0, col: 2, moduleType: "bathroom" },
      { row: 0, col: 3, moduleType: "storage" },
      { row: 1, col: 0, moduleType: "bedroom" },
      { row: 1, col: 1, moduleType: "living" },
      { row: 1, col: 2, moduleType: "living" },
      { row: 1, col: 3, moduleType: "office" },
      { row: 2, col: 0, moduleType: "bedroom" },
      { row: 2, col: 1, moduleType: "kitchen" },
      { row: 2, col: 2, moduleType: "kitchen" },
      { row: 2, col: 3, moduleType: "bathroom" },
    ],
  },
];

function MapLoading() {
  const t = useTranslations("land");
  return (
    <div className="flex h-full items-center justify-center bg-gray-100">
      <div className="text-gray-500">{t("loadingMap")}</div>
    </div>
  );
}

const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <MapLoading />,
});

export default function LandDesigner() {
  const projectId = useProjectId();
  const t = useTranslations("land");
  const tPreset = useTranslations("quickPresets");
  const d = useDataText();
  const { typeName } = useModuleText();
  const { phase, gridCells, setGridCells, setPhase } = useLandStore();
  const userTier = useAuthStore((s) => s.userTier);
  const maxModules = getTierConfig(userTier).features.maxModules;
  const placedModules = gridCells.filter((c) => c.moduleType !== null);
  const [showPresets, setShowPresets] = useState(true);
  const quizProfile = useQuizStore((s) => s.profile);

  // Find best matching preset for quiz profile
  const quizRecommendedPreset = quizProfile
    ? PRESET_LAYOUTS.reduce((best, p) =>
        Math.abs(p.modules - quizProfile.totalModules) < Math.abs(best.modules - quizProfile.totalModules) ? p : best
      , PRESET_LAYOUTS[0])
    : null;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /* ---- Read URL params from Choose page (Step 1) ---- */
  const searchParams = useSearchParams();
  const terrainLat = searchParams.get("lat");
  const terrainLng = searchParams.get("lng");
  const terrainAddr = searchParams.get("address");
  const terrainCity = searchParams.get("city");

  const setMapCenter = useLandStore((s) => s.setMapCenter);
  const setMapZoom = useLandStore((s) => s.setMapZoom);

  useEffect(() => {
    if (terrainLat && terrainLng) {
      // Direct coordinates (from marketplace terrain selection)
      const lat = parseFloat(terrainLat);
      const lng = parseFloat(terrainLng);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        setMapCenter({ lat, lng });
        setMapZoom(18);
      }
    } else if (terrainAddr) {
      // Address only (from "I have land" form) — geocode it
      const query = [terrainAddr, terrainCity, "Romania"].filter(Boolean).join(", ");
      fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
        { headers: { "Accept-Language": "en" } }
      )
        .then((res) => res.json())
        .then((data: { lat: string; lon: string }[]) => {
          if (data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lng = parseFloat(data[0].lon);
            if (Number.isFinite(lat) && Number.isFinite(lng)) {
              setMapCenter({ lat, lng });
              setMapZoom(18);
            }
          }
        })
        .catch(() => { /* geocoding failed, user can search manually */ });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** Apply a preset layout — sets grid cells and skips to modules phase */
  const applyPreset = (preset: PresetLayout) => {
    setGridCells(preset.cells);
    setPhase("modules");
    setShowPresets(false);
  };

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      {/* Header */}
      <header className="flex h-12 md:h-14 items-center justify-between border-b border-gray-200 bg-white px-3 md:px-4 shrink-0">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="text-sm md:text-lg font-bold text-brand-teal-800">
            Modul<span className="text-brand-amber-500">CA</span>
          </span>
        </Link>
        <StepNav activeStep={1} />
        <div className="flex items-center gap-2 md:gap-3 shrink-0">
          <AuthNav />
        </div>
      </header>

      {/* Main Content */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Mobile: floating Tools button — top-right to avoid Leaflet zoom controls */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="md:hidden absolute top-3 right-3 flex items-center gap-1.5 rounded-lg bg-white shadow-lg border border-gray-200 px-3 py-2.5 text-xs font-bold text-brand-charcoal active:scale-95 transition-transform"
          style={{ zIndex: 1100 }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {sidebarOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              : <>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </>
            }
          </svg>
          {sidebarOpen ? t("close") : t("tools")}
        </button>

        {/* Sidebar — hidden on mobile, slides in as overlay */}
        {sidebarOpen && (
          <div
            className="md:hidden fixed inset-0 bg-black/30"
            style={{ zIndex: 1200 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
        <aside
          className={`
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
            md:translate-x-0
            fixed md:static inset-y-0 left-0 md:z-auto
            w-72 md:w-80 flex-shrink-0 overflow-y-auto border-r border-gray-200 bg-white p-4 md:p-5
            transition-transform duration-200 ease-out
            pt-16 md:pt-5
          `}
          style={{ zIndex: 1300 }}
        >
          <h2 className="mb-1 text-xl font-bold text-brand-teal-800">
            {t("title")}
          </h2>
          <p className="mb-5 text-sm text-gray-500">
            {terrainAddr
              ? t("selectedTerrain", { address: `${terrainAddr}${terrainCity ? `, ${terrainCity}` : ""}` })
              : t("intro")}
          </p>

          {/* Quiz recommendation banner */}
          {showPresets && phase === "map" && gridCells.length === 0 && quizRecommendedPreset && quizProfile && (
            <div className="mb-3 rounded-lg border border-brand-teal-200 bg-brand-teal-50 p-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm">🎯</span>
                <span className="text-[10px] font-bold text-brand-teal-700 uppercase tracking-wider">{t("quizTitle")}</span>
              </div>
              <p className="text-[11px] text-brand-teal-600 mb-2">
                {t.rich("quizText", {
                  strong: (chunks) => <strong>{chunks}</strong>,
                  modules: quizProfile.totalModules,
                  area: String(quizProfile.grossArea),
                  layout: d(quizProfile.layout),
                  people: quizProfile.householdSize,
                })}
              </p>
              <button
                onClick={() => applyPreset(quizRecommendedPreset)}
                className="w-full rounded-lg bg-brand-teal-700 px-3 py-2 text-xs font-bold text-white hover:bg-brand-teal-800 transition-colors"
              >
                {t("quizApply", {
                  label: tPreset(`${quizRecommendedPreset.id}.label`),
                  modules: quizRecommendedPreset.modules,
                  area: quizRecommendedPreset.area,
                })}
              </button>
            </div>
          )}

          {/* Quick Start Presets */}
          {showPresets && phase === "map" && gridCells.length === 0 && (
            <div className="mb-5 rounded-lg border border-brand-amber-200 bg-brand-amber-50 p-4">
              <h4 className="mb-1 text-xs font-bold text-brand-amber-700 uppercase tracking-wider flex items-center gap-1.5">
                {t("quickStart")}
              </h4>
              <p className="mb-3 text-[11px] text-brand-amber-600">
                {t("quickStartText")}
              </p>
              <div className="space-y-2">
                {PRESET_LAYOUTS.map((preset) => {
                  const exceedsLimit = maxModules !== -1 && preset.modules > maxModules;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => !exceedsLimit && applyPreset(preset)}
                      disabled={exceedsLimit}
                      className={`w-full flex items-center gap-3 rounded-lg border p-2.5 transition-colors text-left group ${
                        exceedsLimit
                          ? "border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed"
                          : "border-gray-200 bg-white hover:border-brand-amber-400 hover:bg-brand-amber-25"
                      }`}
                    >
                      <span className="text-xl flex-shrink-0">{preset.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-brand-teal-800 group-hover:text-brand-teal-600">
                            {tPreset(`${preset.id}.label`)}
                          </span>
                          <span className="text-[10px] font-bold text-gray-400">
                            {preset.modules} {t("modShort")} · {preset.area}
                            {exceedsLimit && ` · ⬆ ${t("upgrade")}`}
                          </span>
                        </div>
                        <span className="text-[10px] text-gray-500">{tPreset(`${preset.id}.description`)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setShowPresets(false)}
                className="mt-2 w-full text-center text-[10px] text-gray-400 hover:text-gray-600 transition-colors"
              >
                {t("skip")}
              </button>
            </div>
          )}

          {/* Address Search */}
          <div className="mb-5">
            <AddressSearch />
          </div>

          {/* Drawing / Grid controls */}
          <Toolbar />

          {/* Module Palette (in modules phase) */}
          {phase === "modules" && (
            <div className="mt-5">
              <ModulePalette />
            </div>
          )}

          {/* Module Types Legend (always visible) */}
          {(phase === "grid" || phase === "modules") && (
            <div className="mt-5 rounded-lg border border-gray-100 bg-gray-50 p-4">
              <h4 className="mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {t("moduleTypes")}
              </h4>
              <div className="grid grid-cols-2 gap-y-1.5 gap-x-4">
                {MODULE_TYPES.map((m) => (
                  <div key={m.id} className="flex items-center gap-2 text-sm text-gray-600">
                    <div
                      className="h-3 w-3 rounded-sm flex-shrink-0"
                      style={{ backgroundColor: m.color }}
                    />
                    {typeName(m.id)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Selected Area Summary */}
          {placedModules.length > 0 && (
            <div className="mt-5 rounded-lg border border-brand-teal-100 bg-brand-teal-50 p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {t("selectedArea")}
                </h4>
                <span className="rounded-full bg-brand-amber-100 px-2 py-0.5 text-[10px] font-bold text-brand-amber-700 uppercase">
                  {t("livePreview")}
                </span>
              </div>
              <div className="text-lg font-bold text-brand-teal-800">
                {placedModules.length}{maxModules !== -1 ? `/${maxModules}` : ""} {t("moduleCount", { count: placedModules.length })}
              </div>
              <div className="mt-1 text-sm text-brand-teal-600">
                {t("totalUsable", { total: String(builtAreaM2(placedModules)), usable: String(placedModules.length * 7) })}
              </div>
              {/* Mini breakdown */}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {MODULE_TYPES.filter((mt) =>
                  placedModules.some((c) => c.moduleType === mt.id)
                ).map((mt) => {
                  const count = placedModules.filter(
                    (c) => c.moduleType === mt.id
                  ).length;
                  return (
                    <span
                      key={mt.id}
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium text-white"
                      style={{ backgroundColor: mt.color }}
                    >
                      {typeName(mt.id).slice(0, 3).toLocaleUpperCase()} {count}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Info tip */}
          {(phase === "grid" || phase === "modules") && (
            <div className="mt-4 flex gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3">
              <span className="text-blue-500 text-sm flex-shrink-0">&#9432;</span>
              <p className="text-xs text-blue-700">
                {t("gridTip")}
              </p>
            </div>
          )}

          {/* Next Step CTA */}
          {placedModules.length > 0 && (
            <Link
              href={`/project/${projectId}/design`}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-amber-500
                         px-6 py-3.5 text-sm font-semibold text-white transition-colors
                         hover:bg-brand-amber-600"
            >
              {t("nextDesign")}
            </Link>
          )}
          {/* Back to Choose page */}
          <Link
            href={`/project/${projectId}/choose`}
            className="mt-3 w-full block text-center text-[11px] text-gray-400 hover:text-gray-600 transition-colors"
          >
            {t("backToChoose")}
          </Link>
        </aside>

        {/* Map Area */}
        <div className="relative flex-1">
          <MapView />
        </div>
      </div>

      <MobileStepFooter
        activeStep={1}
        info={placedModules.length > 0 ? `${placedModules.length} ${t("modShort")} · ${builtAreaM2(placedModules)}m²` : undefined}
      />
    </div>
  );
}
