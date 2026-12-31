import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

/**
 * Tab title in the visitor's language: `export const generateMetadata = pageTitle("steps.land")`.
 * Without its own title a page shows the home page's.
 */
export const pageTitle = (key: string, more: Metadata = {}) => async (): Promise<Metadata> => {
  const t = await getTranslations();
  return { ...more, title: t(key) };
};
