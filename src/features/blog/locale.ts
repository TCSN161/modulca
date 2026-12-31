/**
 * Locale-aware blog helpers.
 *
 * Merges EN (src/features/blog/articles.ts) and RO (src/features/blog/articles-ro.ts)
 * sources, tagging each article with its language and computing cross-language
 * availability by slug. Pages consume these helpers instead of the raw
 * BLOG_ARTICLES arrays so that RO users see RO-first, fallback-to-EN listings,
 * and the detail page can surface a language-switcher when a translation is
 * available.
 *
 * NOTE: EN + RO have their own arrays; articles written in all three languages
 * have their own file (article-container.ts). No URL
 * changes — routing remains /blog + /blog/[slug]. Locale is read from the
 * next-intl cookie/domain chain on the server.
 */

import type { BlogArticle } from "./articles";
import { BLOG_ARTICLES } from "./articles";
import { BLOG_ARTICLES_RO } from "./articles-ro";
import { CONTAINER_ARTICLE } from "./article-container";
import type { Locale } from "@/i18n/config";

/** Per-article language tag. Derived, not stored on BlogArticle. */
export type ArticleLocale = "en" | "ro" | "nl";

export interface LocalizedBlogArticle extends BlogArticle {
  /** Which source language this article was authored in. */
  language: ArticleLocale;
  /** Other locales in which an article with this slug exists (excluding `language`). */
  availableIn: ArticleLocale[];
}

/** Registry of article sources keyed by language. Extend here to add NL, etc. */
const SOURCES: Record<ArticleLocale, BlogArticle[]> = {
  en: [CONTAINER_ARTICLE.en, ...BLOG_ARTICLES],
  ro: [CONTAINER_ARTICLE.ro, ...BLOG_ARTICLES_RO],
  nl: [CONTAINER_ARTICLE.nl],
};

/**
 * Hidden until rewritten (Costin, 27 Dec 2026): these April articles rest on market
 * figures, taxes and platform features without a checked source. Their old addresses
 * lead to /blog. Take a slug out only when its text has been checked.
 * 29 Dec 2026: the English April articles with the same problem joined them.
 */
export const HIDDEN_SLUGS: ReadonlySet<string> = new Set([
  "casa-modulara-romania",
  "constructii-modulare-vs-traditionale",
  "permis-constructie-romania",
  "cost-casa-modulara-2026",
  "proiect-casa-3d-ai",
  "modular-home-costs-romania-2026",
  "solar-panels-romania-2026",
  "passive-house-worth-it",
  "choosing-architect-romania",
  "building-regulations-romania-2026", // written on the repealed law
  "building-regulations-netherlands-2026",
  "eu-green-building-standards",
  "clt-timber-construction",
  "small-house-big-living",
  "foundation-types-modular",
]);

/** Build a slug → set-of-languages map once, for fast availability lookups. */
function buildSlugIndex(): Map<string, Set<ArticleLocale>> {
  const index = new Map<string, Set<ArticleLocale>>();
  for (const lang of Object.keys(SOURCES) as ArticleLocale[]) {
    for (const article of SOURCES[lang]) {
      if (HIDDEN_SLUGS.has(article.slug)) continue;
      const set = index.get(article.slug) ?? new Set<ArticleLocale>();
      set.add(lang);
      index.set(article.slug, set);
    }
  }
  return index;
}

const SLUG_INDEX = buildSlugIndex();

function tag(article: BlogArticle, language: ArticleLocale): LocalizedBlogArticle {
  const langs = SLUG_INDEX.get(article.slug) ?? new Set<ArticleLocale>([language]);
  const availableIn = [...langs].filter((l) => l !== language);
  return { ...article, language, availableIn };
}

/**
 * Get articles for the listing page, locale-aware.
 *
 * Behavior:
 *   - For each slug, prefer the version in the requested locale.
 *   - Fall back to EN if the requested locale has no version.
 *   - Always include the union of slugs across all sources (no 404 for EN-only
 *     articles when the user is on the RO locale — user intent is "show me
 *     the blog," not "hide English content").
 *   - Sorted newest-first.
 */
export function getLocalizedArticles(locale: Locale): LocalizedBlogArticle[] {
  const byLang = (lang: ArticleLocale) => new Map(SOURCES[lang].map((a) => [a.slug, a]));
  const enMap = byLang("en");
  const roMap = byLang("ro");
  const nlMap = byLang("nl");

  // Priority chain per locale. First hit wins.
  const chain: ArticleLocale[] =
    locale === "ro"
      ? ["ro", "en", "nl"]
      : locale === "nl"
        ? ["nl", "en", "ro"]
        : ["en", "ro", "nl"];

  const maps: Record<ArticleLocale, Map<string, BlogArticle>> = {
    en: enMap,
    ro: roMap,
    nl: nlMap,
  };

  const allSlugs = new Set<string>(SLUG_INDEX.keys());
  const out: LocalizedBlogArticle[] = [];

  for (const slug of allSlugs) {
    for (const lang of chain) {
      const hit = maps[lang].get(slug);
      if (hit) {
        out.push(tag(hit, lang));
        break;
      }
    }
  }

  return out.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

/**
 * Look up a single article by slug, locale-aware.
 *
 * Behavior:
 *   - Prefer the requested locale's version.
 *   - Fall back to EN → any other language.
 *   - Returns undefined only if no source has this slug (true 404).
 */
export function getLocalizedArticle(
  slug: string,
  locale: Locale,
): LocalizedBlogArticle | undefined {
  if (HIDDEN_SLUGS.has(slug)) return undefined;
  const chain: ArticleLocale[] =
    locale === "ro"
      ? ["ro", "en", "nl"]
      : locale === "nl"
        ? ["nl", "en", "ro"]
        : ["en", "ro", "nl"];

  for (const lang of chain) {
    const hit = SOURCES[lang].find((a) => a.slug === slug);
    if (hit) return tag(hit, lang);
  }
  return undefined;
}

/** Union of all slugs across all languages — for generateStaticParams. */
export function getAllLocalizedSlugs(): string[] {
  return [...SLUG_INDEX.keys()];
}

/** Visual metadata per language tag. Keep in sync with i18n/config.ts labels. */
export const LANGUAGE_BADGE: Record<ArticleLocale, { label: string; flag: string; title: string }> =
  {
    en: { label: "EN", flag: "🇬🇧", title: "English" },
    ro: { label: "RO", flag: "🇷🇴", title: "Română" },
    nl: { label: "NL", flag: "🇳🇱", title: "Nederlands" },
  };
