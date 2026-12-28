"use client";

/**
 * Translations for catalogue / demo data (styles, products, demo terrains).
 *
 * The English text in the data files stays the source of truth (and what gets
 * stored); `data.<key>` in ro.json / nl.json overrides it on screen. A string
 * without an entry is shown as it is, so user-typed labels pass through.
 */
import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { dataKey } from "./dataKey";

export { dataKey };

export function useDataText() {
  const t = useTranslations("data");
  return useCallback(
    (text: string): string => {
      const key = dataKey(text);
      return key && t.has(key) ? (t.raw(key) as string) : text;
    },
    [t],
  );
}
