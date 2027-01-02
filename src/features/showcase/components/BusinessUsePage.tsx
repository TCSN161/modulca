import Link from "@/shared/components/SiteLink";
import { useFormatter, useTranslations } from "next-intl";
import Footer from "@/features/shared/components/Footer";
import { askTextGroup, BUSINESS_USES, businessSize, isModelPicture, type BusinessUse } from "../business";
import { BusinessCard, useBusinessPhotos } from "./BusinessCard";
import { ContactButtons } from "./Contact";
import LifeSlider from "./LifeSlider";
import { PresetPlanImage } from "@/shared/components/PresetPlanImage";
import SiteHeader from "./SiteHeader";
import { USE_GRID } from "./UseCard";

/** /uses/[slug] for a business concept: pictures, size, what fits, permits, contact. No price and no guest project. */
export default function BusinessUsePage({ use }: { use: BusinessUse }) {
  const t = useTranslations("showcase");
  const fmt = useFormatter();
  const photos = useBusinessPhotos(use);
  /** Where the pictures of the second variant start; 0 = one variant. */
  const variants = Math.max(0, use.pictures.findIndex((p) => p.endsWith("-glazed")));
  const item = (key: string) => t(`business.items.${use.slug}.${key}`);
  const name = item("name");
  const subject = t("contact.subjectUse", { name });
  /** Texts that differ between the serving hatch and the other groups. */
  const own = (key: "caption" | "base" | "permit" | "contactTitle" | "contactText") => t(use.group ? `business.${use.group}.${key}` : `business.${key}`);
  const { modules, widthM, depthM, areaM2, insideM2, heightM } = businessSize(use);
  const facts = [
    { label: t("detail.exterior"), value: `${fmt.number(widthM)} × ${fmt.number(depthM)} m` },
    { label: t("detail.area"), value: `${fmt.number(areaM2)} m²` },
    insideM2 ? { label: t("business.inside"), value: `≈ ${fmt.number(insideM2)} m²` } : { label: t("detail.modules"), value: fmt.number(modules) },
    { label: t("business.modelHeight"), value: `${fmt.number(heightM)} m` },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-brand-bone-100">
      <SiteHeader />
      <main className="flex-1">
        <section className="px-4 pb-10 pt-6 sm:pt-10">
          <div className="mx-auto max-w-6xl">
            <Link href={`/portfolio#${use.group ?? "business"}`} className="inline-flex min-h-[44px] items-center text-sm font-semibold text-brand-olive-700 hover:underline">
              ← {t(use.group === "home" ? "detail.back" : "business.back")}
            </Link>
            <h1 className="mb-3 mt-2 text-3xl font-extrabold tracking-heading text-brand-charcoal sm:text-5xl">{name}</h1>
            <p className="mb-6 max-w-2xl text-base leading-relaxed text-brand-gray sm:text-lg">{item("intro")}</p>
            <figure className="overflow-hidden rounded-[16px] border border-brand-bone-300 bg-white">
              <LifeSlider
                sets={variants ? [photos.slice(0, variants), photos.slice(variants)] : [photos]}
                setLabels={variants ? [item("setOpen"), item("setGlazed")] : []}
                labels={{ gallery: name, prev: t("life.prev"), next: t("life.next") }}
                sizes="(max-width: 1152px) 100vw, 1152px"
                thumbs
                priority
              />
              <figcaption className="px-5 py-3 text-xs leading-relaxed text-brand-gray">{use.pictures.every(isModelPicture) ? t("business.model.caption") : own("caption")}</figcaption>
            </figure>
            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {facts.map((f) => (
                <div key={f.label} className="rounded-[12px] border border-brand-bone-300 bg-white p-4">
                  <dt className="text-xs text-brand-gray">{f.label}</dt>
                  <dd className="mt-1 text-lg font-bold text-brand-charcoal">{f.value}</dd>
                </div>
              ))}
            </dl>
            {use.template && (
              <div className="mt-6">
                <Link href={`/project/new?use=${use.slug}`} data-testid="business-start" className="btn-primary min-h-[44px] justify-center px-7 py-3 text-center text-sm">{t("business.start")}</Link>
                <p className="mt-3 max-w-2xl text-xs leading-relaxed text-brand-gray">{t("business.startNote")}{use.outside && ` ${t("business.cratesNote")}`}</p>
              </div>
            )}
          </div>
        </section>

        <section className="px-4 pb-10">
          <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
            <div className="rounded-[16px] border border-brand-bone-300 bg-white p-6">
              <h2 className="mb-4 text-xl font-bold tracking-heading text-brand-charcoal">{t("detail.fits")}</h2>
              <ul className="space-y-2 text-sm leading-relaxed text-brand-gray">
                {[item("fit1"), item("fit2"), item("fit3"), own("base")].map((text) => (
                  <li key={text} className="flex gap-2"><span className="text-brand-olive-700">✓</span>{text}</li>
                ))}
              </ul>
              {use.template && (
                <figure className="mt-5">
                  <div className="overflow-hidden rounded-[12px]">{/* one module is small in its garden: closer */}<PresetPlanImage id={use.template} alt={t("plan.alt", { name })} className={modules === 1 ? "scale-[1.8]" : "scale-[1.3]"} /></div>
                  <figcaption className="mt-2 text-xs text-brand-gray">{t("plan.captionTop")}</figcaption>
                </figure>
              )}
              <p className="mt-4 text-sm leading-relaxed text-brand-gray">{t(use.group === "home" ? "business.home.services" : "business.equipment")}</p>
              {t.has(`business.items.${use.slug}.note`) && <p className="mt-3 text-sm leading-relaxed text-brand-charcoal">{item("note")}</p>}
              {use.group !== "home" && (
                <>
                  <h2 className="mb-2 mt-6 text-xl font-bold tracking-heading text-brand-charcoal">{t("business.reuse.title")}</h2>
                  <p className="text-sm leading-relaxed text-brand-gray">{t(`business.reuse.${use.group ?? "hatch"}`)}</p>
                  <p className="mt-2 text-xs leading-relaxed text-brand-gray">{t("business.reuse.limits")}</p>
                </>
              )}
            </div>
            <div className="rounded-[16px] border border-brand-bone-300 bg-white p-6">
              <h2 className="mb-3 text-xl font-bold tracking-heading text-brand-charcoal">{t("detail.route")}</h2>
              <span className="inline-block rounded-full bg-orange-100 px-2.5 py-1 text-[11px] font-semibold leading-tight text-orange-900">{t(use.askPermit ? "route.unclear.chip" : "route.permit.chip")}</span>
              <p className="mt-4 text-sm leading-relaxed text-brand-gray">{use.askPermit ? t(`business.${askTextGroup(use.group)}.ask`) : own("permit")}</p>
              <p className="mt-3 text-xs leading-relaxed text-brand-gray">{t("route.disclaimer")}</p>
            </div>
          </div>
        </section>

        <section id="contact" className="px-4 pb-10">
          <div className="mx-auto max-w-3xl rounded-[16px] border border-brand-bone-300 bg-white p-6 text-center sm:p-10">
            <h2 className="mb-3 text-2xl font-bold tracking-heading text-brand-charcoal sm:text-3xl">{own("contactTitle")}</h2>
            <p className="mx-auto mb-6 max-w-xl text-sm leading-relaxed text-brand-gray sm:text-base">{own("contactText")}</p>
            <ContactButtons subject={subject} className="justify-center" />
          </div>
        </section>

        <section className="px-4 pb-16">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-6 text-2xl font-bold tracking-heading text-brand-charcoal">{t("detail.related")}</h2>
            <div className={USE_GRID}>
              {BUSINESS_USES.filter((b) => b.slug !== use.slug && b.group === use.group).map((b) => <BusinessCard key={b.slug} use={b} />)}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
