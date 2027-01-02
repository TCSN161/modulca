"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/features/auth/store";
import { saveProject } from "@/features/auth/projectService";
import { BUILDING_PRESETS, presetAreas, type PresetArea } from "@/shared/types";
import { PresetPlanImage } from "@/shared/components/PresetPlanImage";
import { applyCells, applyTemplate } from "@/features/design/projectTemplate";
import { findStartModel } from "@/features/guest-project/startUse";
import { GUEST_START_PATH, guestUsePath } from "@/features/guest-project/guestProject";
import { startDraftProject, hasDraftProject, switchProjectScope, copyStoresToProject } from "@/features/design/switchProject";
import { DRAFT_SCOPE } from "@/shared/lib/projectScope";
import { isPlanUiActive } from "@/features/plan-limits/client";
import { planBlockFromSaveError } from "@/features/plan-limits/errors";
import { PlanBlockedMessage } from "@/features/plan-limits/components/PlanBlockedNotice";
import { useLocale } from "next-intl";
import { uiLocale } from "@/features/design/rules/uiText";
import { ANNEX_ENTRY_TEXT } from "@/features/design/annex/annexEntryText";
import { PROJECT_LIMIT_FALLBACK } from "@/shared/i18n/quotaText";
import { useTranslations } from "next-intl";
import { useUiText } from "@/i18n/useUiText";

/**
 * New Project page — wrapped in Suspense because useSearchParams() needs it.
 * Supports URL params:
 *   ?name=MyHouse&preset=house-compact
 * for pre-filling from dashboard template clicks.
 */
const AREAS: PresetArea[] = ["home", "business"];
const AREA_LABEL = { home: "Home and garden", business: "Business and events" } as const;

const inArea = (presetId: string, area: PresetArea) => BUILDING_PRESETS.some((p) => p.id === presetId && presetAreas(p).includes(area));

/** ?area=business, or the area of the chosen template. */
function startArea(asked: string | null, presetId: string | null): PresetArea {
  if (asked === "business") return asked;
  const chosen = BUILDING_PRESETS.find((p) => p.id === presetId);
  return chosen && !presetAreas(chosen).includes("home") ? "business" : "home";
}

function NewProjectForm() {
  const tx = useUiText();
  const tPreset = useTranslations("buildingPresets");
  const tLand = useTranslations("land");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { userId, canCreateProject, isAuthenticated, sessionChecked } = useAuthStore();

  // Pre-fill from URL params (arriving from dashboard template)
  const initialName = searchParams.get("name") || "";
  const initialPreset = searchParams.get("preset");
  // /uses/[slug] → same modules, with the layout and the height shown on that page
  const use = findStartModel(searchParams.get("use"));

  const [name, setName] = useState(initialName);
  const [preset, setPreset] = useState<string | null>(
    initialPreset && BUILDING_PRESETS.some((p) => p.id === initialPreset) ? initialPreset : null
  );
  // 5.17: "Vreau o anexă" — create an empty project, then the annex entry (?start=annex)
  const [annex, setAnnex] = useState(searchParams.get("start") === "annex");
  const lang = uiLocale(useLocale());
  // what the building is for, not who the client is: plan, papers and fittings depend on the use
  const [area, setArea] = useState<PresetArea>(() => startArea(searchParams.get("area"), initialPreset));
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitBlocked, setLimitBlocked] = useState(false);

  // If URL changes post-mount, keep in sync
  useEffect(() => {
    const n = searchParams.get("name");
    const p = searchParams.get("preset");
    if (n) setName(n);
    if (p && BUILDING_PRESETS.some((bp) => bp.id === p)) setPreset(p);
  }, [searchParams]);

  // An old sign-in cookie let a signed-out visitor through: annexes and public models start without an account
  const guestPath = searchParams.get("start") === "annex" ? GUEST_START_PATH : use ? guestUsePath(use.slug) : null;
  useEffect(() => {
    if (guestPath && sessionChecked && !isAuthenticated) router.replace(guestPath);
  }, [guestPath, sessionChecked, isAuthenticated, router]);

  const handleCreate = async () => {
    setError(null);
    setLimitBlocked(false);

    if (!name.trim()) {
      setError(tx("Please enter a project name."));
      return;
    }

    // Respect tier limits — prevents silent failure when user hits cap
    const permission = canCreateProject(lang);
    if (!permission.allowed) {
      // 5.15: with plan limits enforced, the translated text with the ways out
      if (await isPlanUiActive()) {
        setLimitBlocked(true);
        return;
      }
      setError(permission.reason || PROJECT_LIMIT_FALLBACK[lang]);
      return;
    }

    setCreating(true);

    try {
      // BUG-ST10: the template's modules + grid are saved (and applied) with the project
      // A template or blank project starts empty; without a template, keep the wizard's draft
      if (annex || preset || use || !hasDraftProject()) startDraftProject();
      else switchProjectScope(DRAFT_SCOPE);
      const data: Record<string, unknown> = {
        preset: (!annex && preset) || undefined,
        ...(annex
          ? {}
          : use && !preset
          ? applyCells(use.cells, use.height)
          : applyTemplate(preset)),
      };
      const result = await saveProject(userId ?? "demo", { name: name.trim(), data });

      if (result.ok) {
        copyStoresToProject(result.value.id);
        try {
          localStorage.setItem(
            "modulca-active-project",
            JSON.stringify({ id: result.value.id, name: result.value.name })
          );
        } catch {
          /* non-critical: localStorage might be disabled */
        }
        router.push(annex ? `/project/${result.value.id}/choose?start=annex` : `/project/${result.value.id}/land`);
        return; // Don't reset creating — page is navigating
      }

      if (planBlockFromSaveError(result.error) === "createBlocked") {
        setLimitBlocked(true);
        return;
      }

      // Save failed — show concrete error instead of silently re-enabling button
      setError(
        result.error?.message ||
          tx("Could not create project. Please try again, or sign in if you haven't.")
      );
    } catch (err) {
      console.error("[NewProject] Failed to create:", err);
      setError(err instanceof Error ? err.message : tx("An unexpected error occurred."));
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-lg">
        <Link
          href="/dashboard"
          className="mb-4 inline-flex min-h-[44px] items-center gap-1 text-sm text-gray-500 hover:text-brand-teal-800"
        >
          ← {tx("Back to Dashboard")}
        </Link>

        <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-100">
          <h1 className="mb-1 text-xl font-bold text-brand-teal-800">{annex ? ANNEX_ENTRY_TEXT.cardTitle[lang] : tx("New Project")}</h1>
          <p className="mb-6 text-sm text-gray-500">
            {annex ? ANNEX_ENTRY_TEXT.newProjectText[lang] : tx("Name your project and optionally pick a starting template.")}
          </p>

          <div className="mb-5">
            <label
              htmlFor="project-name"
              className="mb-1 block text-xs font-medium text-gray-600"
            >
              {tx("Project Name")}
            </label>
            <input
              id="project-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && name.trim() && !creating) handleCreate();
              }}
              placeholder={annex ? ANNEX_ENTRY_TEXT.newProjectPlaceholder[lang] : tx(area === "business" ? "My business" : "My Modular Home")}
              autoFocus={!initialName}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-brand-teal-500 focus:ring-1 focus:ring-brand-teal-500"
            />
          </div>

          <div className="mb-5">
            <span id="area-label" className="mb-1 block text-xs font-medium text-gray-600">{tx("What is it for?")}</span>
            <div role="group" aria-labelledby="area-label" className="grid grid-cols-2 gap-2">
              {AREAS.map((a) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={area === a}
                  data-testid={`new-project-area-${a}`}
                  onClick={() => {
                    setArea(a);
                    if (a === "business") setAnnex(false);
                    if (preset && !inArea(preset, a)) setPreset(null);
                  }}
                  className={`min-h-[44px] rounded-lg border-2 px-3 py-2 text-sm font-semibold transition-colors ${
                    area === a ? "border-brand-amber-500 bg-brand-amber-50 text-brand-teal-800" : "border-gray-100 text-gray-700 hover:border-gray-200"
                  }`}
                >
                  {tx(AREA_LABEL[a])}
                </button>
              ))}
            </div>
            {area === "business" && (
              <p className="mt-2 text-xs leading-relaxed text-gray-600" data-testid="new-project-business-note">
                {tx("Business use usually needs a building permit. The price of the fittings is on request.")}
              </p>
            )}
          </div>

          <button
            type="button"
            hidden={area === "business"}
            aria-pressed={annex}
            data-testid="new-project-annex"
            onClick={() => {
              setAnnex(!annex);
              if (!annex) setPreset(null);
            }}
            className={`mb-5 w-full rounded-lg border-2 px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
              annex ? "border-brand-amber-500 bg-brand-amber-50 text-brand-teal-800" : "border-gray-100 text-gray-700 hover:border-gray-200"
            }`}
          >
            🌲 {ANNEX_ENTRY_TEXT.newProjectOption[lang]}
          </button>

          <div className={annex ? "hidden" : "mb-6"}>
            <span id="template-label" className="mb-2 block text-xs font-medium text-gray-600">
              {tx("Start from template (optional)")}
            </span>
            <div role="group" aria-labelledby="template-label" className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {BUILDING_PRESETS.filter((bp) => presetAreas(bp).includes(area))
                .sort((a, b) => Number(b.category === "business") - Number(a.category === "business")).map((bp) => (
                <button
                  key={bp.id}
                  type="button"
                  aria-label={`${tPreset(`${bp.id}.label`)}, ${tLand("presetModules", { count: bp.cells.length })}`}
                  aria-pressed={preset === bp.id}
                  data-testid={`template-${bp.id}`}
                  onClick={() => {
                    setPreset(preset === bp.id ? null : bp.id);
                    if (error) setError(null);
                  }}
                  className={`flex flex-col overflow-hidden rounded-lg border-2 text-left transition-colors ${
                    preset === bp.id
                      ? "border-brand-amber-500 bg-brand-amber-50"
                      : "border-gray-100 hover:border-gray-200"
                  }`}
                >
                  <PresetPlanImage id={bp.id} />
                  <div className="px-2 py-1.5">
                    <div className="text-xs font-semibold text-gray-700">{tPreset(`${bp.id}.label`)}</div>
                    <div className="text-[11px] text-gray-500">{tLand("presetModules", { count: bp.cells.length })}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Error display — user sees concrete reason if save fails */}
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {limitBlocked && (
            <div className="mb-4">
              <PlanBlockedMessage block="createBlocked" />
            </div>
          )}

          <button
            onClick={handleCreate}
            disabled={!name.trim() || creating}
            className="w-full rounded-lg bg-brand-amber-500 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-amber-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {creating ? tx("Creating...") : tx("Create Project")}
          </button>
          {!name.trim() && (
            <p className="mt-2 text-center text-xs text-gray-500" data-testid="new-project-name-hint">
              {tx("Write a project name above to continue.")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function NewProjectPage() {
  const tx = useUiText();
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50">
          <div className="text-sm text-gray-400">{tx("Loading...")}</div>
        </div>
      }
    >
      <NewProjectForm />
    </Suspense>
  );
}
