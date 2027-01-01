import { useTranslations } from "next-intl";
import Link from "@/shared/components/SiteLink";
import ModuleLife from "./ModuleLife";

const POINTS = ["combine", "grow", "system", "timber"] as const;
/** Costin, 29 Dec 2026: complete modules are one way of three, panels and building on site are the others. */
const WAYS = ["whole", "panels", "site"] as const;
/** `better` marks who does better on that row: the container wins two of them, and we say so. */
const ROWS = [
  { id: "inside", better: "module" },
  { id: "walls", better: "module" },
  { id: "openings", better: "module" },
  { id: "join", better: "module" },
  { id: "transport", better: "container" },
  { id: "access", better: "module" },
  { id: "ready", better: "container" },
] as const;

/**
 * Why timber modules, and how they compare with a converted shipping container
 * (Costin, 29 Dec 2026). Container sizes: ISO 668, 2.438 m outside, 2.33 m inside.
 * Module sizes are design sizes; nothing here is a measured or tested value.
 */
export default function WhyModules() {
  const t = useTranslations("showcase.why");
  return (
    <section id="why" className="scroll-mt-20 border-t border-brand-bone-300/60 px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-3 text-2xl font-bold tracking-heading text-brand-charcoal sm:text-3xl">{t("title")}</h2>
        <p className="mb-8 max-w-2xl text-sm leading-relaxed text-brand-gray sm:text-base">{t("subtitle")}</p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {POINTS.map((k) => (
            <li key={k} className="rounded-[12px] border border-brand-bone-300 bg-white p-5">
              <h3 className="mb-1 text-base font-bold text-brand-charcoal">{t(`points.${k}.title`)}</h3>
              <p className="text-sm leading-relaxed text-brand-gray">{t(`points.${k}.text`)}</p>
            </li>
          ))}
        </ul>

        <ModuleLife />

        <h3 className="mb-2 mt-12 text-xl font-bold tracking-heading text-brand-charcoal sm:text-2xl">{t("build.title")}</h3>
        <p className="mb-6 max-w-2xl text-sm leading-relaxed text-brand-gray sm:text-base">{t("build.text")}</p>
        <ul className="grid gap-4 sm:grid-cols-3" data-testid="build-ways">
          {WAYS.map((k) => (
            <li key={k} className="rounded-[12px] border border-brand-bone-300 bg-white p-5">
              <h4 className="mb-1 text-base font-bold text-brand-charcoal">{t(`build.${k}.title`)}</h4>
              <p className="text-sm leading-relaxed text-brand-gray">{t(`build.${k}.text`)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-brand-charcoal">{t("build.note")}</p>

        <h3 className="mb-2 mt-12 text-xl font-bold tracking-heading text-brand-charcoal sm:text-2xl">{t("compare.title")}</h3>
        <p className="mb-6 max-w-2xl text-sm leading-relaxed text-brand-gray sm:text-base">{t("compare.text")}</p>
        <ul className="overflow-hidden rounded-[12px] border border-brand-bone-300 bg-white" data-testid="container-compare">
          {ROWS.map(({ id, better }) => (
            <li key={id} className="grid grid-cols-2 gap-x-4 gap-y-2 border-b border-brand-bone-300 p-4 last:border-b-0 sm:grid-cols-[1fr_2fr_2fr] sm:gap-x-6 sm:p-5">
              <h4 className="col-span-2 text-sm font-bold text-brand-charcoal sm:col-span-1">{t(`rows.${id}.title`)}</h4>
              {(["container", "module"] as const).map((who) => (
                <div key={who} className="text-sm leading-relaxed text-brand-gray">
                  <span className="mb-1 block text-xs font-semibold text-brand-olive-700">
                    {t(`compare.${who}`)}
                    {better === who && <span aria-label={t("compare.better")} role="img"> ✓</span>}
                  </span>
                  {t(`rows.${id}.${who}`)}
                </div>
              ))}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-brand-charcoal">{t("compare.when")}</p>
        <Link href="/blog/container-or-timber-module" className="mt-2 inline-flex min-h-[44px] items-center text-sm font-semibold text-brand-olive-700 underline">
          {t("compare.more")}
        </Link>
        <p className="mt-3 max-w-3xl text-xs leading-relaxed text-brand-gray">{t("compare.note")}</p>
      </div>
    </section>
  );
}
