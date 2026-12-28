"use client";

/**
 * Texts of the architect workspace (about 460, for one page of the Architect plan).
 * They stay out of src/i18n/messages because those are sent to the browser with every page.
 * The English text stays in the component; architectText.test.ts checks that each has RO and NL.
 */
import { useCallback } from "react";
import { useLocale } from "next-intl";
import { RO } from "./ro";
import { NL } from "./nl";

const TEXTS: Record<string, Record<string, string>> = { ro: RO, nl: NL };

export function useArchitectText() {
  const texts = TEXTS[useLocale()];
  return useCallback(
    (text: string, values: Record<string, string | number> = {}): string =>
      (texts?.[text] ?? text).replace(/\{(\w+)\}/g, (all, name: string) => (name in values ? String(values[name]) : all)),
    [texts],
  );
}
