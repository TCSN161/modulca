"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PlanProjectsResponse } from "./api";
import { fetchPlanProjects, planUiActive } from "./client";

/**
 * GET /api/plan/projects for the signed-in user (5.14). `plan` is null until loaded and stays null when the
 * server cannot answer (demo, signed out, error). `active` = enforcement on + migration 017 ready; while it is
 * false the dashboard shows no locks and no plan banners.
 */
export function usePlanProjects(enabled: boolean) {
  const [plan, setPlan] = useState<PlanProjectsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const seq = useRef(0);

  const reload = useCallback(async () => {
    if (!enabled) return;
    const n = ++seq.current;
    setLoading(true);
    const data = await fetchPlanProjects();
    if (n !== seq.current) return;
    setPlan(data);
    setLoading(false);
    setLoaded(true);
  }, [enabled]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { plan, setPlan, loading, loaded, reload, active: planUiActive(plan) };
}

/** Locale date (day month year) for an ISO string; "" when missing. */
export function formatPlanDate(iso: string | null | undefined, locale: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(locale === "ro" ? "ro-RO" : locale === "nl" ? "nl-NL" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
