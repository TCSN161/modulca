"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { PERMIT_STEPS } from "../../permits/steps";
import { CITY_CONTACTS } from "../../permits/cityContacts";
import {
  EMPTY_STEP,
  loadTrackerState,
  saveTrackerState,
  type PermitStepState,
} from "../../permits/storage";
import { getActiveProject } from "../../projectSnapshot";
import { useProjectId } from "@/shared/hooks/useProjectId";
import PermitCityContact from "./PermitCityContact";
import PermitRouteCard from "./PermitRouteCard";
import type { RouteInputs } from "../../permits/route";

/**
 * Building Permit Tracker — project management zone for tracking
 * the Romanian building permit process (CATUC, Law 169/2026).
 * Data: features/design/permits/* (steps, city contacts, per-project storage).
 */

export default function PermitTracker({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("permits");
  const routeProjectId = useProjectId();
  // undefined = not loaded yet, null = no saved project (draft tracker)
  const [projectId, setProjectId] = useState<string | null | undefined>(undefined);
  const [steps, setSteps] = useState<Record<string, PermitStepState>>({});
  const [selectedCity, setSelectedCity] = useState("");
  const [routeInputs, setRouteInputs] = useState<Partial<RouteInputs>>({});
  const [expandedStep, setExpandedStep] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      // client-only, after mount: localStorage is never read during render
      // the saved project the design store holds; else the URL id ("demo" = no project)
      const id = getActiveProject().id ?? (routeProjectId !== "demo" ? routeProjectId : undefined);
      const state = loadTrackerState(id);
      setProjectId(id ?? null);
      setSteps(state.steps);
      setSelectedCity(state.selectedCity);
      setRouteInputs(state.routeInputs ?? {});
    }
  }, [open, routeProjectId]);

  const updateStep = useCallback((id: string, update: Partial<PermitStepState>) => {
    setSteps((prev) => {
      const next = {
        ...prev,
        [id]: { ...EMPTY_STEP, ...prev[id], ...update },
      };
      saveTrackerState(projectId, { steps: next, selectedCity, routeInputs });
      return next;
    });
  }, [projectId, selectedCity, routeInputs]);

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    saveTrackerState(projectId, { steps, selectedCity: city, routeInputs });
  };

  const handleRouteChange = (next: Partial<RouteInputs>) => {
    setRouteInputs(next);
    saveTrackerState(projectId, { steps, selectedCity, routeInputs: next });
  };
  const cityContact = CITY_CONTACTS.find((c) => c.city === selectedCity);
  const completedCount = PERMIT_STEPS.filter((s) => steps[s.id]?.completed).length;
  const progress = Math.round((completedCount / PERMIT_STEPS.length) * 100);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-end">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white shadow-xl flex flex-col">
        {/* Header */}
        <div className="border-b border-gray-200 px-5 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-gray-900">Building Permit Tracker</h2>
              <p className="text-[11px] text-gray-500 mt-0.5">Romanian Construction Authorization Process</p>
            </div>
            <button onClick={onClose} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* City Selector */}
          <div className="mt-3">
            <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Your City / Municipality</label>
            <select
              value={selectedCity}
              onChange={(e) => handleCityChange(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs focus:border-brand-amber-500 focus:outline-none bg-white"
            >
              <option value="">Select your city...</option>
              {CITY_CONTACTS.map((c) => (
                <option key={c.city} value={c.city}>
                  {c.city} ({c.county})
                </option>
              ))}
            </select>
          </div>

          {/* City Contact Card (PT-1: unverified contacts show only a check-with-the-city-hall note) */}
          {cityContact && <PermitCityContact contact={cityContact} />}
          {projectId === null && (
            <p className="mt-2 text-[10px] text-gray-500">{t("draftNote")}</p>
          )}

          {/* Progress bar */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-[10px] text-gray-500 mb-1">
              <span>{completedCount} of {PERMIT_STEPS.length} steps completed</span>
              <span className="font-bold text-brand-teal-800">{progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-teal-800 to-emerald-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Steps */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
          {/* PT-3: probable route (AC / notification / none), first thing in the list */}
          <div className="-mt-3 mb-1">
            <PermitRouteCard inputs={routeInputs} onChange={handleRouteChange} />
          </div>
          {PERMIT_STEPS.map((step, i) => {
            const state = steps[step.id] || EMPTY_STEP;
            const isExpanded = expandedStep === step.id;

            return (
              <div
                key={step.id}
                className={`rounded-lg border transition-colors ${
                  state.completed
                    ? "border-emerald-200 bg-emerald-50/50"
                    : "border-gray-200 bg-white"
                }`}
              >
                {/* Main row */}
                <div className="flex items-center gap-3 px-3 py-2.5">
                  {/* Checkbox */}
                  <button
                    onClick={() => updateStep(step.id, {
                      completed: !state.completed,
                      completedDate: !state.completed ? new Date().toISOString().slice(0, 10) : null,
                    })}
                    className={`h-5 w-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                      state.completed
                        ? "bg-emerald-500 border-emerald-500"
                        : "border-gray-300 hover:border-brand-amber-500"
                    }`}
                  >
                    {state.completed && (
                      <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>

                  {/* Step info */}
                  <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setExpandedStep(isExpanded ? null : step.id)}>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-400 font-bold">{i + 1}</span>
                      <span className={`text-xs font-semibold ${state.completed ? "text-emerald-700 line-through" : "text-gray-800"}`}>
                        {step.label}
                      </span>
                      {step.required && !state.completed && (
                        <span className="text-[9px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-bold">REQUIRED</span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400">{step.labelRo}</span>
                  </div>

                  {/* Document indicator */}
                  {state.docName && (
                    <div className="flex-shrink-0">
                      <span className="text-[9px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full font-medium">DOC</span>
                    </div>
                  )}

                  {/* Expand arrow */}
                  <button onClick={() => setExpandedStep(isExpanded ? null : step.id)} className="flex-shrink-0 text-gray-400">
                    <svg className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="px-3 pb-3 pt-1 border-t border-gray-100 space-y-3">
                    <p className="text-[11px] text-gray-500 leading-relaxed">{step.description}</p>

                    {/* Completion date */}
                    {state.completed && state.completedDate && (
                      <div className="text-[10px] text-emerald-600">
                        Completed on {state.completedDate}
                      </div>
                    )}

                    {/* Document upload placeholder */}
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Document Reference</label>
                      <input
                        type="text"
                        value={state.docName || ""}
                        onChange={(e) => updateStep(step.id, { docName: e.target.value || null })}
                        placeholder="e.g., CU_Nr_123_2026.pdf"
                        className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs focus:border-brand-amber-500 focus:outline-none"
                      />
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Notes</label>
                      <textarea
                        value={state.notes}
                        onChange={(e) => updateStep(step.id, { notes: e.target.value })}
                        rows={2}
                        placeholder="Any notes about this step..."
                        className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs focus:border-brand-amber-500 focus:outline-none resize-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-5 py-3 text-center">
          <p className="text-[10px] text-gray-400">
            Based on Romanian building regulations (CATUC — Legea 169/2026, Monitorul Oficial 661/10.08.2026, effective 25.08.2026). Contact your local primărie for specific requirements.
          </p>
        </div>
      </div>
    </div>
  );
}
