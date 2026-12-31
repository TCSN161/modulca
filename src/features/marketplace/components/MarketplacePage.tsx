"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import StepNav from "@/features/design/components/shared/StepNav";
import MobileStepFooter from "@/features/design/components/shared/MobileStepFooter";
import dynamic from "next/dynamic";
import { useProjectId } from "@/shared/hooks/useProjectId";
import { GUEST_SCOPE } from "@/shared/lib/projectScope";
import AnnexEntryFlow from "@/features/design/components/annexEntry/AnnexEntryFlow";
import AnnexEntryCard from "@/features/design/components/annexEntry/AnnexEntryCard";
import { useMoney } from "@/i18n/useMoney";

/** Only here: it brings the whole public model list with it. */
const GuestUseStart = dynamic(() => import("@/features/guest-project/components/GuestUseStart"), { ssr: false });

type LandMode = "choose" | "have-land" | "play" | "annex";

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function MarketplacePage() {
  const projectId = useProjectId();
  const router = useRouter();
  const tx = useTranslations("choose");
  const [mode, setMode] = useState<LandMode>("choose");
  const [useSlug, setUseSlug] = useState<string | null>(null);

  // "Let me play" mode — redirect to Land page with no params
  useEffect(() => {
    if (mode === "play") {
      router.push(`/project/${projectId}/land?mode=play`);
    }
  }, [mode, router]);

  // 5.17: /project/[id]/choose?start=annex opens the annex entry directly (from /project/new)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("start") === "annex") setMode("annex");
    // "Try this model" from a public page, without an account
    else if (projectId === GUEST_SCOPE) setUseSlug(q.get("use"));
  }, [projectId]);

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      {/* Header */}
      <header className="flex h-14 items-center justify-between border-b border-gray-200 bg-white px-6 shrink-0">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-brand-teal-800">
            Modul<span className="text-brand-amber-500">CA</span>
          </span>
        </Link>
        <StepNav activeStep={0} />
        {/* 1.08: the annex entry needs no land; this button took people off the route */}
        {mode !== "annex" && !useSlug && (
          <Link href={`/project/${projectId}/land`} className="hidden shrink-0 rounded-lg bg-brand-olive-700 px-4 py-2 text-sm md:block font-semibold text-white hover:bg-brand-olive-800 transition-colors">
            {tx("nextDrawLand")}
          </Link>
        )}
      </header>

      {/* Mode Chooser — shown initially */}
      {useSlug ? (
        <GuestUseStart slug={useSlug} />
      ) : mode === "choose" ? (
        <LandModeChooser onSelect={setMode} />
      ) : mode === "annex" ? (
        <AnnexEntryFlow projectId={projectId} onBack={() => setMode("choose")} />
      ) : mode === "have-land" ? (
        <HaveLandFlow onBack={() => setMode("choose")} />
      ) : null}
      {mode === "annex" || useSlug ? <div className="h-16 shrink-0 md:hidden" /> : <MobileStepFooter activeStep={0} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Land Mode Chooser — annex, own land, or just explore                 */
/* ------------------------------------------------------------------ */

function LandModeChooser({ onSelect }: { onSelect: (mode: LandMode) => void }) {
  const tx = useTranslations("choose");
  return (
    <div className="flex-1 flex items-center justify-center p-8 bg-brand-bone-100">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-10">
          <p className="label-caps mb-3">{tx("stepOne")}</p>
          <h1 className="text-3xl font-bold tracking-heading text-brand-charcoal mb-2">
            {tx("whereTitle")}
          </h1>
          <p className="text-brand-gray">
            {tx("whereSubtitle")}
          </p>
        </div>

        <AnnexEntryCard onSelect={() => onSelect("annex")} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* I Have Land */}
          <button
            onClick={() => onSelect("have-land")}
            className="group rounded-[12px] border border-brand-bone-300 bg-white p-6 text-left shadow-card transition-all hover:shadow-subtle hover:border-brand-olive-400"
          >
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[12px] bg-brand-bone-200 text-2xl group-hover:bg-brand-olive-100 transition-colors">
              🏡
            </div>
            <h2 className="text-base font-bold text-brand-charcoal mb-2">
              {tx("haveTitle")}
            </h2>
            <p className="text-xs text-brand-gray leading-relaxed mb-4">
              {tx("haveText")}
            </p>
            <div className="flex items-center gap-1 text-sm font-semibold text-brand-olive-700 group-hover:text-brand-olive-500 transition-colors">
              {tx("haveCta")}
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>

          {/* Let Me Play */}
          <button
            onClick={() => onSelect("play")}
            className="group rounded-[12px] border border-brand-bone-300 bg-white p-6 text-left shadow-card transition-all hover:shadow-subtle hover:border-brand-olive-400"
          >
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[12px] bg-brand-bone-200 text-2xl group-hover:bg-brand-olive-100 transition-colors">
              🎮
            </div>
            <h2 className="text-base font-bold text-brand-charcoal mb-2">
              {tx("playTitle")}
            </h2>
            <p className="text-xs text-brand-gray leading-relaxed mb-4">
              {tx("playText")}
            </p>
            <div className="flex items-center gap-1 text-sm font-semibold text-brand-olive-700 group-hover:text-brand-olive-500 transition-colors">
              {tx("playCta")}
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </button>
        </div>

        {/* 1.10: no land listings until real ones come with the owner's consent */}
        <p className="mt-8 rounded-[12px] border border-dashed border-brand-bone-400 bg-brand-bone-200 p-5 text-center text-sm text-brand-gray">
          <span className="font-semibold text-brand-charcoal">{tx("sellQuestion")}</span>{" "}
          <Link
            href={`/contact?topic=other&about=${encodeURIComponent(tx("sellAbout"))}`}
            className="font-semibold text-brand-olive-700 underline hover:text-brand-olive-500"
          >
            {tx("sellCta")}
          </Link>
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  "I Have Land" Flow                                                  */
/* ------------------------------------------------------------------ */

function HaveLandFlow({ onBack }: { onBack: () => void }) {
  const { num } = useMoney();
  const projectId = useProjectId();
  const tx = useTranslations("choose");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [county, setCounty] = useState("");
  const [area, setArea] = useState("");
  const [zoning, setZoning] = useState("residential");
  const [hasWater, setHasWater] = useState(true);
  const [hasElectricity, setHasElectricity] = useState(true);
  const [hasGas, setHasGas] = useState(false);
  const [hasSewer, setHasSewer] = useState(false);
  const [hasCU, setHasCU] = useState(false);
  const [notes, setNotes] = useState("");

  const canProceed = address.trim() && city.trim() && area.trim();

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();
    if (address) params.set("address", address);
    if (city) params.set("city", city);
    if (county) params.set("county", county);
    if (area) params.set("area", area);
    if (zoning) params.set("zoning", zoning);
    return params.toString();
  }, [address, city, county, area, zoning]);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-2xl p-8">
        <button
          onClick={onBack}
          className="mb-6 flex items-center gap-1 text-sm text-brand-teal-800 hover:underline"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          {tx("back")}
        </button>

        <h1 className="text-2xl font-bold text-brand-teal-800 mb-1">{tx("detailsTitle")}</h1>
        <p className="text-sm text-gray-500 mb-8">
          {tx("detailsSubtitle")}
        </p>

        <div className="space-y-6">
          {/* Location */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">{tx("location")}</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">{tx("street")}</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={tx("streetPh")}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-brand-amber-500 focus:outline-none focus:ring-1 focus:ring-brand-amber-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{tx("cityTown")}</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={tx("cityPh")}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-brand-amber-500 focus:outline-none focus:ring-1 focus:ring-brand-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{tx("county")}</label>
                  <input
                    type="text"
                    value={county}
                    onChange={(e) => setCounty(e.target.value)}
                    placeholder={tx("countyPh")}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-brand-amber-500 focus:outline-none focus:ring-1 focus:ring-brand-amber-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Terrain Details */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">{tx("terrainDetails")}</h3>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{tx("areaRequired")}</label>
                  <input
                    type="number"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder={tx("areaPh")}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-brand-amber-500 focus:outline-none focus:ring-1 focus:ring-brand-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{tx("zoning")}</label>
                  <select
                    value={zoning}
                    onChange={(e) => setZoning(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-brand-amber-500 focus:outline-none"
                  >
                    <option value="residential">{tx("zone_residential")}</option>
                    <option value="mixed">{tx("mixedUse")}</option>
                    <option value="commercial">{tx("zone_commercial")}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-2">{tx("utilitiesAvailable")}</label>
                <div className="flex flex-wrap gap-3">
                  <ToggleChip label={tx("water")} active={hasWater} onToggle={() => setHasWater(!hasWater)} />
                  <ToggleChip label={tx("electricity")} active={hasElectricity} onToggle={() => setHasElectricity(!hasElectricity)} />
                  <ToggleChip label={tx("gas")} active={hasGas} onToggle={() => setHasGas(!hasGas)} />
                  <ToggleChip label={tx("sewer")} active={hasSewer} onToggle={() => setHasSewer(!hasSewer)} />
                </div>
              </div>
            </div>
          </div>

          {/* Permits */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">{tx("documentation")}</h3>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={hasCU}
                onChange={(e) => setHasCU(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-brand-amber-500 accent-brand-amber-500"
              />
              <div>
                <span className="text-sm font-medium text-gray-700">{tx("haveCu")}</span>
                <p className="text-[11px] text-gray-400 mt-0.5">{tx("cuHint")}</p>
              </div>
            </label>
            <div className="mt-4">
              <label className="block text-xs font-medium text-gray-600 mb-1">{tx("notes")}</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder={tx("notesPh")}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-brand-amber-500 focus:outline-none focus:ring-1 focus:ring-brand-amber-500 resize-none"
              />
            </div>
          </div>

          {/* Summary + CTA */}
          {canProceed && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
              <h3 className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-3">{tx("quickEstimate")}</h3>
              <div className="space-y-1 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>{tx("terrainArea")}</span>
                  <span className="font-medium">{num(Number(area))} m²</span>
                </div>
                <div className="flex justify-between">
                  <span>{tx("maxModules")}</span>
                  <span className="font-medium">{Math.max(2, Math.floor(Number(area) / 40))}</span>
                </div>
                <div className="flex justify-between">
                  <span>{tx("recommendedLayout")}</span>
                  <span className="font-medium">
                    {Number(area) >= 600 ? tx("layoutVilla") : Number(area) >= 300 ? tx("layoutFamily") : tx("layoutCompact")}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Link
              href={`/project/${projectId}/land?${buildQueryString()}`}
              className={`flex-1 rounded-lg py-3 text-center text-sm font-bold text-white transition-colors ${
                canProceed
                  ? "bg-brand-amber-500 hover:bg-brand-amber-600"
                  : "bg-gray-300 pointer-events-none"
              }`}
            >
              {tx("startDesigning")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Shared small components                                            */
/* ------------------------------------------------------------------ */

function ToggleChip({ label, active, onToggle }: { label: string; active: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
        active
          ? "bg-emerald-100 text-emerald-700 border border-emerald-300"
          : "bg-gray-100 text-gray-400 border border-gray-200"
      }`}
    >
      {active ? "✓" : "✗"} {label}
    </button>
  );
}
