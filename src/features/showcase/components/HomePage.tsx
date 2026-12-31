import Link from "@/shared/components/SiteLink";
import { useFormatter, useTranslations } from "next-intl";
import Footer from "@/features/shared/components/Footer";
import { GRID_PITCH_M } from "@/features/design/sharedWalls";
import { softwareAppSchema, jsonLdScript } from "@/shared/lib/schema";
import { gallerySize } from "../galleries";
import SiteHeader from "./SiteHeader";
import Hero from "./Hero";
import UseGroups from "./UseGroups";
import ContactSection from "./Contact";
import Faq from "./Faq";
import ProcessSteps from "./ProcessSteps";
import { PriceIncludes } from "./Sections";
import WhyModules from "./WhyModules";

/** 5.36: one shared wall between neighbours (2.75 m pitch). The same module in five shapes, terrace counted as a module. */
const at = (...cells: [row: number, col: number][]) => cells.map(([row, col]) => ({ row, col }));
const SIZES = [
  at([0, 0]),
  at([0, 0], [0, 1]),
  at([0, 0], [0, 1], [0, 2]),
  at([0, 0], [0, 1], [1, 0], [1, 1]),
  at([0, 0], [0, 1], [0, 2], [1, 1], [1, 2]),
].map((cells) => ({ cells, ...gallerySize({ cells }) }));

/** Houses, subscriptions and design offices: last on the page, each with its own place. */
const OTHER_ENTRIES = [
  { id: "house", href: "/project/demo/choose" },
  { id: "plans", href: "/pricing#plans" },
  { id: "offices", href: "/design-offices" },
] as const;

export default function HomePage() {
  const t = useTranslations("showcase");
  const fmt = useFormatter();

  return (
    <div className="flex min-h-screen flex-col bg-brand-bone-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(softwareAppSchema()) }} />
      <SiteHeader />

      <main className="flex-1">
        <Hero />

        <section id="uses" className="scroll-mt-20 px-4 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-3 text-2xl font-bold tracking-heading text-brand-charcoal sm:text-3xl">{t("usesSection.title")}</h2>
            <p className="mb-6 max-w-2xl text-sm leading-relaxed text-brand-gray sm:text-base">{t("usesSection.subtitle")}</p>
            <UseGroups />
            <Link href="/portfolio#business" data-testid="home-business" className="mt-4 inline-flex min-h-[44px] items-center text-sm font-semibold text-brand-olive-700 hover:underline">
              {t("business.homeLink")} →
            </Link>
          </div>
        </section>

        <ProcessSteps />

        <section id="sizes" className="scroll-mt-20 px-4 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-3 text-2xl font-bold tracking-heading text-brand-charcoal sm:text-3xl">{t("sizes.title")}</h2>
            <p className="mb-10 max-w-2xl text-sm leading-relaxed text-brand-gray sm:text-base">{t("sizes.subtitle")}</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {SIZES.map(({ cells, widthM, depthM, areaM2 }) => (
                <div key={cells.length} className="flex flex-col rounded-[12px] border border-brand-bone-300 bg-white p-4 last:col-span-2 sm:last:col-span-1" data-testid={`shape-${cells.length}`}>
                  <svg viewBox="-0.2 -0.2 8.9 6.2" className="mb-4 h-20 w-full sm:h-24" aria-hidden="true">
                    {cells.map(({ row, col }) => (
                      <rect
                        key={`${row}-${col}`}
                        x={(8.5 - widthM) / 2 + col * GRID_PITCH_M}
                        y={(5.75 - depthM) / 2 + row * GRID_PITCH_M}
                        width={3}
                        height={3}
                        fill="#E5E8D8"
                        stroke="#56642B"
                        strokeWidth={0.08}
                      />
                    ))}
                  </svg>
                  <p className="text-base font-extrabold leading-snug tracking-heading text-brand-charcoal">
                    {t("size.short", { width: fmt.number(widthM), depth: fmt.number(depthM), area: fmt.number(areaM2) })}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-brand-gray">{t(`sizes.m${cells.length}`)}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 max-w-3xl text-xs leading-relaxed text-brand-gray">{t("sizes.note")}</p>
          </div>
        </section>

        <WhyModules />
        <PriceIncludes />
        <Faq />
        <ContactSection subject={t("contact.subjectGeneral")} />

        <section id="for-builders" className="scroll-mt-20 border-t border-brand-bone-300/60 px-4 py-16">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-6 text-2xl font-bold tracking-heading text-brand-charcoal">{t("builders.title")}</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {OTHER_ENTRIES.map(({ id, href }) => (
                <div key={id} className="flex flex-col rounded-[12px] border border-brand-bone-300 bg-white p-5">
                  <h3 className="mb-1 text-base font-bold text-brand-charcoal">{t(`builders.${id}.title`)}</h3>
                  <p className="mb-3 text-sm leading-relaxed text-brand-gray">{t(`builders.${id}.text`)}</p>
                  <Link href={href} className="mt-auto py-1 text-sm font-semibold text-brand-olive-700 hover:underline">
                    {t(`builders.${id}.link`)} →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
