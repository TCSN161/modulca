import Link from "@/shared/components/SiteLink";
import { useFormatter, useTranslations } from "next-intl";
import { askTextGroup, BUSINESS_USES, businessImagePath, businessSize, isModelPicture, type BusinessUse } from "../business";
import type { Slide } from "../useSlides";
import CardPhotos from "./CardPhotos";
import { USE_GRID } from "./UseCard";

export function useBusinessPhotos(use: BusinessUse): Slide[] {
  const t = useTranslations("showcase");
  const tr = useTranslations("render");
  const name = t(`business.items.${use.slug}.name`);
  return use.pictures.map((file) => {
    const caption = t(`life.scenes.${file}`);
    if (isModelPicture(file)) {
      return { src: businessImagePath(use.slug, file), badge: t("business.model.badge"), shortBadge: t("business.model.short"), caption, alt: t("business.model.alt", { name, scene: caption }) };
    }
    return { src: businessImagePath(use.slug, file), badge: t("life.badge"), shortBadge: tr("aiImage"), caption, alt: t("life.alt", { name, scene: caption }) };
  });
}

export function BusinessCard({ use }: { use: BusinessUse }) {
  const t = useTranslations("showcase");
  const fmt = useFormatter();
  const href = `/uses/${use.slug}`;
  const { widthM, depthM, areaM2 } = businessSize(use);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[16px] border border-brand-bone-300 bg-white shadow-card transition-shadow focus-within:outline focus-within:outline-2 focus-within:outline-brand-olive-700 hover:shadow-subtle">
      <CardPhotos slides={useBusinessPhotos(use)} href={href} labels={{ prev: t("life.prev"), next: t("life.next") }} priority={false} />
      <div className="relative flex flex-1 flex-col gap-2 p-3 sm:p-5">
        <h3 className="text-sm font-bold leading-snug tracking-heading text-brand-charcoal sm:text-lg">
          <Link href={href} className="outline-none after:absolute after:inset-0">{t(`business.items.${use.slug}.name`)}</Link>
        </h3>
        <p className="hidden text-sm leading-relaxed text-brand-gray sm:block">{t(`business.items.${use.slug}.tagline`)}</p>
        <p className="text-xs text-brand-gray">
          {t("size.short", { width: fmt.number(widthM), depth: fmt.number(depthM), area: fmt.number(areaM2) })}
        </p>
        <p className="mt-auto border-t border-brand-bone-300 pt-2 text-xs font-semibold leading-snug text-brand-charcoal sm:text-sm">
          {t(use.askPermit ? `business.${askTextGroup(use.group)}.askLine` : "business.cardLine")}
        </p>
      </div>
    </article>
  );
}

/** By what the building is for, not by who the client is: a person may want a café, a company a garden office. */
const JUMPS = [
  { area: "areaHome", ids: ["annexes", "home"] },
  { area: "areaBusiness", ids: ["business", "summer", "shops", "events", "tourism", "firms", "services"] },
  { area: "areaCommunity", ids: ["community", "farm"] },
] as const;

/** "Concepte" page: links to the groups below, because the page is long. */
export function ConceptJumps() {
  const t = useTranslations("showcase.business.jump");
  return (
    <nav aria-label={t("label")} className="mt-8 lg:-mx-16">
      {JUMPS.map(({ area, ids }) => (
        <div key={area} className="mt-5">
          <p id={area} className="mb-2 text-sm font-bold text-brand-charcoal">{t(area)}</p>
          <ul aria-labelledby={area} className="flex flex-wrap justify-center gap-2">
            {ids.map((id) => (
              <li key={id}>
                <a href={`#${id}`} className="inline-flex min-h-[44px] items-center rounded-full border border-brand-bone-300 bg-white px-4 text-sm font-semibold text-brand-olive-700 hover:border-brand-olive-700">{t(id)}</a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** "Concepte" page: the business concepts, apart from the garden annexes: more for the home, serving hatches, then the other groups. */
export default function BusinessSection() {
  const t = useTranslations("showcase.business");
  const group = (id: NonNullable<BusinessUse["group"]>) => ({ id, title: t(`${id}.title`), text: t(`${id}.text`), uses: BUSINESS_USES.filter((b) => b.group === id) });
  const groups = [
    group("home"),
    { id: "business", title: t("title"), text: t("text"), uses: BUSINESS_USES.filter((b) => !b.group) },
    group("summer"),
    group("shops"),
    group("events"),
    group("tourism"),
    group("firms"),
    group("services"),
    group("community"),
    group("farm"),
  ];
  return groups.map((g) => (
    <section key={g.id} id={g.id} className="scroll-mt-20">
      <h2 className="mb-3 mt-12 text-2xl font-bold tracking-heading text-brand-charcoal">{g.title}</h2>
      <p className="mb-6 max-w-2xl text-sm leading-relaxed text-brand-gray sm:text-base">{g.text}</p>
      <div className={USE_GRID}>{g.uses.map((b) => <BusinessCard key={b.slug} use={b} />)}</div>
    </section>
  ));
}
