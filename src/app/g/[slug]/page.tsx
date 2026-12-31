/**
 * /g/[slug] — individual render landing page.
 *
 * Dual purpose:
 *   1. Share target from the QR watermark — public, indexable, SEO-friendly
 *   2. Conversion funnel: "Design your own like this" CTA + rating widget
 */

import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { dataKey } from "@/i18n/dataKey";
import { getStyleDirection } from "@/features/design/styles";
import { AuthNav } from "@/features/auth/components/AuthNav";
import Footer from "@/features/shared/components/Footer";
import {
  getRenderBySlug,
  listRelatedRenders,
  getGallerySettings,
} from "@/features/gallery/service";
import { formatCost, ratingAverage } from "@/features/gallery/types";
import RatingWidget from "@/features/gallery/components/RatingWidget";
import GalleryCard from "@/features/gallery/components/GalleryCard";
import AiImageLabel from "@/shared/components/AiImageLabel";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const render = await getRenderBySlug(slug);
  const t = await getTranslations("galleryPage.render");
  if (!render) return { title: t("notFound") };

  const title = render.promptExcerpt
    ? render.promptExcerpt.slice(0, 60)
    : t("design", { engine: render.engineId });
  const description = t("description");

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: render.imageUrl
        ? [{ url: render.imageUrl, width: 1200, height: 900 }]
        : [],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function RenderLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const render = await getRenderBySlug(slug);
  if (!render) notFound();
  const t = await getTranslations("galleryPage.render");
  const gallery = (await getTranslations("galleryPage"))("gallery");
  const fmt = await getFormatter();
  // Stored ids (room, style) in the visitor's language, as on GalleryCard.
  const rooms = await getTranslations("moduleTypes");
  const data = await getTranslations("data");
  const room = render.roomType && rooms.has(render.roomType) ? rooms(render.roomType) : render.roomType;
  const styleLabel = render.styleDirection && (getStyleDirection(render.styleDirection as never)?.label ?? render.styleDirection);
  const style = styleLabel && data.has(dataKey(styleLabel)) ? (data.raw(dataKey(styleLabel)) as string) : styleLabel;

  const [related, settings] = await Promise.all([
    listRelatedRenders(render, 4),
    getGallerySettings(),
  ]);

  const showPrice =
    settings.showPricesGlobally && settings.showEstimatedCost && render.showPrice;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    contentUrl: render.imageUrl,
    thumbnailUrl: render.thumbUrl,
    description: render.promptExcerpt,
    creator: { "@type": "Organization", name: "ModulCA" },
    datePublished: render.createdAt,
  };

  return (
    <div className="min-h-screen bg-brand-bone-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-brand-bone-300/60 bg-white/95 backdrop-blur-md px-4 md:px-8">
        <Link href="/" className="text-lg font-bold text-brand-charcoal tracking-tight">
          Modul<span className="text-brand-olive-700">CA</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm text-brand-gray">
          <Link href="/gallery" className="hover:text-brand-olive-700 transition-colors">{gallery}</Link>
          <Link href="/portfolio" className="hover:text-brand-olive-700 transition-colors">{t("concepts")}</Link>
          <Link href="/pricing" className="hover:text-brand-olive-700 transition-colors">{t("pricing")}</Link>
        </nav>
        <AuthNav />
      </header>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-4 text-xs text-brand-gray">
        <Link href="/gallery" className="hover:text-brand-olive-700">{gallery}</Link>
        <span className="mx-2">/</span>
        <span className="text-brand-charcoal font-semibold">
          {render.promptExcerpt?.slice(0, 40) || render.slug}
        </span>
      </div>

      <section className="max-w-6xl mx-auto px-4 md:px-8">
        <div className="grid md:grid-cols-5 gap-8 items-start">
          {/* Image */}
          <div className="md:col-span-3">
            <div className="relative aspect-[4/3] rounded-[16px] overflow-hidden bg-brand-bone-200 shadow-card">
              {render.imageUrl ? (
                <>
                <Image
                  src={render.imageUrl}
                  alt={render.promptExcerpt || t("label")}
                  fill
                  sizes="(max-width: 768px) 100vw, 60vw"
                  className="object-cover"
                  priority
                />
                <AiImageLabel className="bottom-3 left-3" />
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm text-brand-gray">
                  {t("archivedLong")}
                </div>
              )}
            </div>

            <div className="mt-4">
              <RatingWidget
                slug={render.slug}
                initialAvg={ratingAverage(render)}
                initialCount={render.ratingCount}
                size="lg"
                showCount={settings.showRatingCounts}
              />
            </div>
          </div>

          {/* Details + CTA */}
          <aside className="md:col-span-2">
            <div className="rounded-[16px] bg-white border border-brand-bone-300/60 shadow-card p-6">
              <p className="text-xs font-bold text-brand-olive-700 uppercase tracking-[0.08em] mb-1">
                {t("label")}
              </p>
              <h1 className="text-xl font-bold text-brand-charcoal tracking-heading mb-4">
                {render.promptExcerpt?.slice(0, 80) || t("design", { engine: render.engineId })}
              </h1>

              <dl className="space-y-2 text-sm">
                {render.roomType && (
                  <MetaRow label={t("room")} value={room ?? render.roomType} />
                )}
                {render.styleDirection && (
                  <MetaRow label={t("style")} value={style ?? render.styleDirection} />
                )}
                {render.finishLevel && (
                  <MetaRow label={t("finish")} value={render.finishLevel} />
                )}
                {render.moduleCount && (
                  <MetaRow label={t("modules")} value={`${render.moduleCount} × 3×3m`} />
                )}
                {render.areaSqm && (
                  <MetaRow label={t("area")} value={`${fmt.number(render.areaSqm)} m²`} />
                )}
                {showPrice && render.estimatedCostEur && (
                  <MetaRow label={t("cost")} value={formatCost(render.estimatedCostEur)} />
                )}
                <MetaRow label={t("engine")} value={render.engineId} />
                <MetaRow
                  label={t("published")}
                  value={fmt.dateTime(new Date(render.createdAt), {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                />
              </dl>

              <div className="mt-6 pt-6 border-t border-brand-bone-300/60">
                <p className="text-sm text-brand-gray mb-4">
                  {t("ask")}
                </p>
                <Link
                  href="/project/new"
                  className="btn-primary w-full text-center py-3"
                >
                  {t("cta")}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 md:px-8 py-16">
          <h2 className="text-lg font-bold text-brand-charcoal tracking-heading mb-4">
            {t("similar")}
          </h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((r) => (
              <GalleryCard key={r.id} render={r} showPrice={showPrice} />
            ))}
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-xs text-brand-gray">{label}</dt>
      <dd className="text-sm font-semibold text-brand-charcoal capitalize">{value}</dd>
    </div>
  );
}
