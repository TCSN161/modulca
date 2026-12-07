import Link from "next/link";
import { getImageProps } from "next/image";
import { useTranslations } from "next-intl";
import { imagePath } from "../uses";

/**
 * Desktop: wide render behind the text (hero.jpg, building on the right).
 * Below lg: the 4:3 render on top, whole building visible, text under it.
 */
export default function Hero() {
  const t = useTranslations("showcase");
  const common = { alt: t("concept.alt", { name: t("uses.garden-office.name") }), fill: true, sizes: "100vw", priority: true };
  const { props: wide } = getImageProps({ ...common, src: imagePath("hero") });
  const { props: small } = getImageProps({ ...common, src: imagePath("garden-office") });

  return (
    <section className="relative lg:flex lg:min-h-[78vh] lg:items-center">
      <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto">
        <picture>
          <source media="(min-width: 1024px)" srcSet={wide.srcSet} sizes="100vw" />
          {/* eslint-disable-next-line @next/next/no-img-element -- art direction via getImageProps */}
          <img {...small} alt={common.alt} className="object-cover" />
        </picture>
        <div className="absolute inset-0 hidden bg-gradient-to-r from-black/75 via-black/20 to-transparent lg:block" />
        <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white">
          {t("concept.badge")}
        </span>
      </div>
      <div className="relative mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="max-w-lg">
          <h1 className="mb-4 text-4xl font-extrabold leading-[1.05] tracking-heading text-brand-charcoal sm:text-5xl lg:text-6xl lg:text-white">
            {t("hero.title")}
          </h1>
          <p className="mb-7 text-base leading-relaxed text-brand-gray sm:text-lg lg:text-white/90">{t("hero.subtitle")}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href="#uses" className="btn-primary min-h-[44px] justify-center px-7 py-3.5 text-center text-base">
              {t("hero.ctaUses")}
            </a>
            <Link
              href="/project/new"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[12px] border border-brand-bone-400 bg-white px-7 py-3.5 text-base font-semibold text-brand-charcoal hover:bg-brand-bone-200"
            >
              {t("hero.ctaLand")}
            </Link>
          </div>
          <Link
            href="/project/demo/choose"
            className="mt-4 inline-block py-1 text-sm font-medium text-brand-gray underline underline-offset-4 hover:text-brand-charcoal lg:text-white/85 lg:hover:text-white"
          >
            {t("hero.demo")}
          </Link>
        </div>
      </div>
    </section>
  );
}
