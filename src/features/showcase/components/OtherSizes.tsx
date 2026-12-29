import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { findGallery, gallerySize, lifeImagePath } from "../galleries";
import { OTHER_SIZES } from "../otherSizes";

/**
 * Under every size group: one large picture of each other size, so that the
 * visitor stays curious (Costin, 29 Dec 2026). A click opens that group
 * (UseTabs listens for data-open-tab). Always under its own title: these are
 * not examples of the chosen size.
 */
export default function OtherSizes({ modules }: { modules: number }) {
  const t = useTranslations("showcase");
  const fmt = useFormatter();

  return (
    <section className="mt-12 border-t border-brand-bone-300 pt-10" data-testid={`other-sizes-${modules}`}>
      <h3 className="text-xl font-bold tracking-heading text-brand-charcoal sm:text-2xl">{t("usesSection.otherTitle")}</h3>
      <p className="mb-6 mt-2 text-sm leading-relaxed text-brand-gray sm:text-base">{t("usesSection.otherText")}</p>
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
        {OTHER_SIZES[modules].map(({ slug, file, scene }) => {
          const gallery = findGallery(slug)!;
          const count = gallery.cells.length;
          const size = gallerySize(gallery);
          const name = t(`life.items.${slug}.name`);
          return (
            <button
              key={slug}
              type="button"
              data-open-tab={`m${count}`}
              className="group flex flex-col overflow-hidden rounded-[16px] border border-brand-bone-300 bg-white text-left shadow-card transition-shadow hover:shadow-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-olive-700"
            >
              <span className="relative block aspect-video w-full overflow-hidden bg-brand-bone-200">
                <Image
                  src={lifeImagePath(slug, file)}
                  alt={t("life.alt", { name, scene: t(`life.scenes.${scene}`) })}
                  fill
                  sizes="(min-width: 1152px) 564px, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white">{t("life.badge")}</span>
              </span>
              <span className="block p-4 sm:p-5">
                <span className="block text-base font-bold leading-snug tracking-heading text-brand-charcoal sm:text-lg">{name}</span>
                <span className="mt-1 block text-xs text-brand-gray sm:text-sm">
                  {t("size.short", { width: fmt.number(size.widthM), depth: fmt.number(size.depthM), area: fmt.number(size.areaM2) })}
                </span>
                <span className="mt-2 block text-sm font-semibold text-brand-olive-700 group-hover:underline">{t("usesSection.otherOpen", { count })} →</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
