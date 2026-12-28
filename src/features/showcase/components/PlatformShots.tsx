import Image from "next/image";
import Link from "@/shared/components/SiteLink";
import { useLocale, useTranslations } from "next-intl";

const SHOTS = ["land", "model", "render", "paperwork"] as const;

/**
 * "What you do on the platform": four real screenshots of the demo project
 * (docs/research/site/capture-platform.js remakes them after UI changes).
 */
export default function PlatformShots() {
  const t = useTranslations("showcase.platform");
  const locale = useLocale();
  const lang = locale === "ro" || locale === "nl" ? locale : "en";

  return (
    <section id="platform" className="scroll-mt-20 px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-3 text-2xl font-bold tracking-heading text-brand-charcoal sm:text-3xl">{t("title")}</h2>
        <p className="mb-10 max-w-2xl text-sm leading-relaxed text-brand-gray sm:text-base">{t("subtitle")}</p>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SHOTS.map((shot, i) => (
            <li key={shot} className="overflow-hidden rounded-[12px] border border-brand-bone-300 bg-white">
              <div className="relative aspect-[4/3] border-b border-brand-bone-300">
                <Image
                  src={`/images/platform/${shot}-${lang}.jpg`}
                  alt={t(`${shot}.alt`)}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
              <div className="p-4">
                <h3 className="mb-1 text-base font-bold text-brand-charcoal">
                  {i + 1}. {t(`${shot}.title`)}
                </h3>
                <p className="text-sm leading-relaxed text-brand-gray">{t(`${shot}.text`)}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/project/demo/choose" className="text-sm font-semibold text-brand-olive-700 hover:underline">
            {t("demo")}
          </Link>
          <p className="text-xs text-brand-gray">{t("credit")}</p>
        </div>
      </div>
    </section>
  );
}
