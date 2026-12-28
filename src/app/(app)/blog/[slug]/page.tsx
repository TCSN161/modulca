import Link from "@/shared/components/SiteLink";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import {
  getLocalizedArticle,
  getAllLocalizedSlugs,
  HIDDEN_SLUGS,
  LANGUAGE_BADGE,
} from "@/features/blog/locale";
import { ArticleBlocks } from "@/features/blog/ArticleBlocks";
import { ArticleLanguageSwitcher } from "@/features/blog/ArticleLanguageSwitcher";
import type { Locale } from "@/i18n/config";
import { articleSchema, breadcrumbListSchema, jsonLdScript, SITE_URL } from "@/shared/lib/schema";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllLocalizedSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const locale = (await getLocale()) as Locale;
  const article = getLocalizedArticle(slug, locale);
  if (!article) return {};
  const ogUrl = `/og?title=${encodeURIComponent(article.title)}&subtitle=${encodeURIComponent("ModulCA Blog")}`;
  const pageUrl = `${SITE_URL}/blog/${slug}`;
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      url: pageUrl,
      publishedTime: article.date,
      authors: [article.author],
      locale: article.language,
      images: [
        {
          url: ogUrl,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [ogUrl],
    },
  };
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params;
  if (HIDDEN_SLUGS.has(slug)) redirect("/blog"); // temporary (307), until rewritten
  const locale = (await getLocale()) as Locale;
  const article = getLocalizedArticle(slug, locale);
  if (!article) notFound();
  const t = await getTranslations("blogPage");

  const dateLocale =
    article.language === "ro" ? "ro-RO" : article.language === "nl" ? "nl-NL" : "en-US";
  const badge = LANGUAGE_BADGE[article.language];

  /* JSON-LD structured data for SEO */
  const pageUrl = `${SITE_URL}/blog/${slug}`;
  const ogImage = `${SITE_URL}/og?title=${encodeURIComponent(article.title)}&subtitle=${encodeURIComponent("ModulCA Blog")}`;
  const jsonLd = articleSchema({
    title: article.title,
    description: article.excerpt,
    url: pageUrl,
    imageUrl: ogImage,
    datePublished: article.date,
    authorName: article.author,
  });
  const breadcrumbs = breadcrumbListSchema([
    { name: "Home", url: SITE_URL },
    { name: "Blog", url: `${SITE_URL}/blog` },
    { name: article.title, url: pageUrl },
  ]);

  return (
    <div className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbs) }}
      />
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link href="/" className="text-lg font-bold text-brand-teal-800">
            Modul<span className="text-brand-amber-500">CA</span>
          </Link>
          <Link href="/blog" className="text-sm text-gray-500 hover:text-brand-teal-800">
            &larr; {t("allArticles")}
          </Link>
        </div>
      </header>

      <article lang={article.language} className="mx-auto max-w-3xl px-4 py-12">
        {/* Meta */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs text-gray-400">
              {new Date(article.date).toLocaleDateString(dateLocale, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
            <span className="text-xs text-gray-300">&middot;</span>
            <span className="text-xs text-gray-400">{t("minRead", { min: article.readMinutes })}</span>
            <span className="text-xs text-gray-300">&middot;</span>
            <span className="text-xs text-gray-400">{article.author}</span>
            <span
              className="ml-auto inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-gray-500"
              title={badge.title}
              aria-label={t("language", { name: badge.title })}
            >
              <span aria-hidden="true">{badge.flag}</span>
              <span>{badge.label}</span>
            </span>
          </div>

          {/* Language switcher: shown only if a translation of this slug
              exists in another language. Clicking sets the locale cookie and
              reloads the same /blog/[slug] URL, letting the server re-resolve
              the article in the chosen language. */}
          <ArticleLanguageSwitcher
            label={t("alsoIn")}
            available={article.availableIn.map((lang) => ({ lang, title: t("readIn", { name: LANGUAGE_BADGE[lang].title }) }))}
          />

          <h1 className="text-3xl font-bold text-brand-teal-800 leading-tight mb-3">
            {article.title}
          </h1>
          <p className="text-lg text-gray-500 leading-relaxed">{article.excerpt}</p>
        </div>

        <hr className="mb-8 border-gray-100" />

        {/* Body */}
        <div className="space-y-8">
          {article.sections.map((section, i) => (
            <section key={i}>
              {section.heading && (
                <h2 className="text-xl font-bold text-brand-teal-800 mb-3">
                  {section.heading}
                </h2>
              )}
              {section.body && section.body.split("\n\n").map((para, j) => (
                <p key={j} className="text-gray-600 leading-relaxed mb-3">
                  {para}
                </p>
              ))}
              {section.blocks && <ArticleBlocks blocks={section.blocks} />}
            </section>
          ))}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mt-10 pt-6 border-t border-gray-100">
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-brand-teal-50 px-3 py-1 text-xs font-medium text-brand-teal-700"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-10 rounded-xl bg-gray-50 border border-gray-100 p-6 text-center">
          <h3 className="text-lg font-bold text-brand-teal-800 mb-2">
            {t("articleCtaTitle")}
          </h3>
          <p className="text-sm text-gray-500 mb-4">
            {t("articleCtaText")}
          </p>
          <Link
            href="/project/demo/land"
            className="inline-flex rounded-lg bg-brand-amber-500 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-amber-600 transition-colors"
          >
            {t("articleCtaButton")}
          </Link>
        </div>
      </article>
    </div>
  );
}
