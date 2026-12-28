import Link from "@/shared/components/SiteLink";
import { useFormatter, useTranslations } from "next-intl";
import { gallerySize, lifeImagePath, type LifeGallery } from "../galleries";
import { likelyPackage } from "../packageLine";
import { findUse } from "../uses";
import LifeSlider from "./LifeSlider";

/** A model in everyday scenes: AI pictures, size, likely package. Wide: picture left, text right. */
export default function LifeCard({ gallery, link = true }: { gallery: LifeGallery; link?: boolean }) {
  const t = useTranslations("showcase");
  const tp = useTranslations("pricing.packages");
  const fmt = useFormatter();
  const { slug, sets, cells } = gallery;
  const name = t(`life.items.${slug}.name`);
  const size = gallerySize(gallery);
  const use = findUse(gallery.use);
  const pack = use && likelyPackage(use);

  return (
    <article
      data-testid={`life-${slug}`}
      className="overflow-hidden rounded-[16px] border border-brand-bone-300 bg-white shadow-card lg:grid lg:grid-cols-[3fr_2fr]"
    >
      <LifeSlider
        sets={sets.map((set) => set.map(({ file, scene }) => {
          const caption = t(`life.scenes.${scene}`);
          return { src: lifeImagePath(slug, file), caption, alt: t("life.alt", { name, scene: caption }) };
        }))}
        setLabels={sets.map((_, i) => t("life.set", { n: i + 1 }))}
        badge={t("life.badge")}
        labels={{ gallery: name, prev: t("life.prev"), next: t("life.next") }}
      />
      <div className="flex flex-col gap-2 p-4 sm:p-6">
        <h3 className="text-lg font-bold leading-snug tracking-heading text-brand-charcoal sm:text-xl">{name}</h3>
        <p className="text-xs text-brand-gray sm:text-sm">
          {t("usesSection.tab", { count: cells.length })} ·{" "}
          {t("size.short", { width: fmt.number(size.widthM), depth: fmt.number(size.depthM), area: fmt.number(size.areaM2) })}
        </p>
        <p className="text-sm leading-relaxed text-brand-gray">{t(`life.items.${slug}.text`)}</p>
        <p className="mt-auto border-t border-brand-bone-300 pt-3 text-sm font-semibold leading-snug text-brand-charcoal" data-testid={`package-life-${slug}`}>
          {pack ? t(`package.${pack.route}`, { price: tp("eur", { n: pack.eur }) }) : t("life.house")}
        </p>
        {link && (
          <Link
            href={use ? `/uses/${use.slug}` : "/contact"}
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-brand-olive-700 hover:underline"
          >
            {use ? t("life.more") : t("life.ask")} →
          </Link>
        )}
      </div>
    </article>
  );
}
