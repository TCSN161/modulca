import Link from "@/shared/components/SiteLink";
import { useFormatter, useTranslations } from "next-intl";
import { likelyPackage } from "../packageLine";
import { useModelPhotos } from "../usePhotos";
import { sizeOf, type UseCase } from "../uses";
import CardPhotos from "./CardPhotos";
import PlanSvg from "./PlanSvg";

/** Two small cards per row on a phone, three on a large screen. */
export const USE_GRID = "grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3";

export default function UseCard({ use, priority = false }: { use: UseCase; priority?: boolean }) {
  const t = useTranslations("showcase");
  const tp = useTranslations("pricing.packages");
  const fmt = useFormatter();
  const size = sizeOf(use);
  const pack = likelyPackage(use);
  const name = t(`uses.${use.slug}.name`);
  const href = `/uses/${use.slug}`;
  const photos = useModelPhotos(use);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[16px] border border-brand-bone-300 bg-white shadow-card transition-shadow focus-within:outline focus-within:outline-2 focus-within:outline-brand-olive-700 hover:shadow-subtle">
      {photos.length > 0 ? (
        <CardPhotos slides={photos} href={href} labels={{ prev: t("life.prev"), next: t("life.next") }} priority={priority} />
      ) : (
        <div className="relative flex aspect-[4/3] items-center justify-center bg-brand-bone-200 p-6">
          <PlanSvg use={use} label={t("plan.alt", { name })} className="max-h-full w-full" />
        </div>
      )}
      <div className="relative flex flex-1 flex-col gap-2 p-3 sm:p-5">
        <h3 className="text-sm leading-snug sm:text-lg font-bold tracking-heading text-brand-charcoal">
          {/* the link covers the text part; the pictures have their own */}
          <Link href={href} className="outline-none after:absolute after:inset-0">{name}</Link>
        </h3>
        <p className="hidden text-sm leading-relaxed text-brand-gray sm:block">{t(`uses.${use.slug}.tagline`)}</p>
        <div className="flex items-end justify-between gap-3">
          <p className="text-xs text-brand-gray">
            {t("size.short", { width: fmt.number(size.widthM), depth: fmt.number(size.depthM), area: fmt.number(size.areaM2) })}
          </p>
          {use.render && <PlanSvg use={use} label={t("plan.alt", { name })} className="hidden max-h-16 w-24 shrink-0 sm:block" />}
        </div>
        <p className="mt-auto border-t border-brand-bone-300 pt-2 text-xs font-semibold leading-snug text-brand-charcoal sm:text-sm" data-testid={`package-${use.slug}`}>
          {t(`package.${pack.route}`, { price: tp("eur", { n: pack.eur }) })}
        </p>
      </div>
    </article>
  );
}
