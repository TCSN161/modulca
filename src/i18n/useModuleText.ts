"use client";

/**
 * Display names for module types. Stored values (moduleType ids and the
 * generated room labels such as "BEDROOM02") are never changed.
 */
import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { MODULE_TYPES } from "@/shared/types";
import { generateLabel } from "@/features/design/moduleDefaults";

export function useModuleText() {
  const names = useTranslations("moduleTypes");
  const shorts = useTranslations("moduleShort");

  /** "bedroom" → "Dormitor" */
  const typeName = useCallback(
    (id: string) => (names.has(id) ? names(id) : MODULE_TYPES.find((m) => m.id === id)?.label ?? id),
    [names],
  );

  /** "bedroom" → "DOR" */
  const typeShort = useCallback(
    (id: string) => (shorts.has(id) ? shorts(id) : id.slice(0, 3).toUpperCase()),
    [shorts],
  );

  /** Stored "BEDROOM02" → "DORMITOR02"; anything not generated is shown as is. */
  const roomLabel = useCallback(
    (moduleType: string, label: string) => {
      const base = generateLabel(moduleType, 0);
      const suffix = label.startsWith(base) ? label.slice(base.length) : null;
      if (suffix === null || !/^\d*$/.test(suffix) || !names.has(moduleType)) return label;
      return names(moduleType).toLocaleUpperCase() + (suffix ? ` ${suffix}` : "");
    },
    [names],
  );

  return { typeName, typeShort, roomLabel };
}
