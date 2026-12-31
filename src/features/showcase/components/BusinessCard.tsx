import Link from "@/shared/components/SiteLink";
import { useFormatter, useTranslations } from "next-intl";
import { BUSINESS_SIZE, BUSINESS_USES, businessImagePath, type BusinessUse } from "../business";
import type { Slide } from "../useSlides";
import CardPhotos from "./CardPhotos";
import { USE_GRID } from "./UseCard";

export function useBusinessPhotos(use: BusinessUse): Slide[] {
  const t = useTranslations("showcase");
  const tr = useTranslations("render");
  const name = t(`business.items.${use.slug}.name`);
  return use.pictures.map((file) => {
    const caption = t(`life.scenes.${file}`);
    return { src: businessImagePath(use.slug, file), badge: t("life.badge"), shortBadge: tr("aiImage"), caption, alt: t("life.alt", { name, scene: caption }) };
  });
}

export function BusinessCard({ use }: { use: BusinessUse }) {
  const t = useTranslations("showcase");
  const fmt = useFormatter();
  const href = `/uses/${use.slug}`;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[16px] border border-brand-bone-300 bg-white shadow-card transition-shadow focus-within:outline focus-within:outline-2 focus-within:outline-brand-olive-700 hover:shadow-subtle">
      <CardPhotos slides={useBusinessPhotos(use)} href={href} labels={{ prev: t("life.prev"), next: t("life.next") }} priority={false} />
      <div className="relative flex flex-1 flex-col gap-2 p-3 sm:p-5">
        <h3 className="text-sm font-bold leading-snug tracking-heading text-brand-charcoal sm:text-lg">
          <Link href={href} className="outline-none after:absolute after:inset-0">{t(`business.items.${use.slug}.name`)}</Link>
        </h3>
        <p className="hidden text-sm leading-relaxed text-brand-gray sm:block">{t(`business.items.${use.slug}.tagline`)}</p>
        <p className="text-xs text-brand-gray">
          {t("size.short", { width: fmt.number(BUSINESS_SIZE.widthM), depth: fmt.number(BUSINESS_SIZE.depthM), area: fmt.number(BUSINESS_SIZE.areaM2) })}
        </p>
        <p className="mt-auto border-t border-brand-bone-300 pt-2 text-xs font-semibold leading-snug text-brand-charcoal sm:text-sm">
          {t("business.cardLine")}
        </p>
      </div>
    </article>
  );
}

/** "Concepte" page: the business concepts, apart from the garden annexes. */
export default function BusinessSection() {
  const t = useTranslations("showcase.business");
  return (
    <section id="business" className="scroll-mt-20">
      <h2 className="mb-3 mt-12 text-2xl font-bold tracking-heading text-brand-charcoal">{t("title")}</h2>
      <p className="mb-6 max-w-2xl text-sm leading-relaxed text-brand-gray sm:text-base">{t("text")}</p>
      <div className={USE_GRID}>{BUSINESS_USES.map((b) => <BusinessCard key={b.slug} use={b} />)}</div>
    </section>
  );
}
