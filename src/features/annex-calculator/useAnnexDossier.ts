"use client";

import { useEffect, useMemo, useState } from "react";
import { useDesignStore } from "@/features/design/store";
import { getActiveProject } from "@/features/design/projectSnapshot";
import { parseTrackerState, permitStorageKey } from "@/features/design/permits/storage";
import type { RouteInputs } from "@/features/design/permits/route";
import { annexDossier } from "./annexDossier";

/** Route and price for the open project, with the answers given in the permit questions. */
export function useAnnexDossier(projectId: string) {
  const modules = useDesignStore((s) => s.modules);
  const [answers, setAnswers] = useState<Partial<RouteInputs>>({});
  // localStorage only after mount (hydration); same key as QuoteRequest
  useEffect(() => {
    const id = getActiveProject().id ?? (projectId !== "demo" ? projectId : undefined);
    setAnswers(parseTrackerState(localStorage.getItem(permitStorageKey(id)))?.routeInputs ?? {});
  }, [projectId]);
  return useMemo(() => annexDossier(modules, answers), [modules, answers]);
}
