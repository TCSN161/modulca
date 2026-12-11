import { useLocale, useTranslations } from "next-intl";
import { uiLocale } from "@/features/design/rules/uiText";
import { annexType } from "@/features/design/annex/annexTypes";
import { addonsFor } from "@/features/design/annex/annexAddons";
import { HEIGHT_ORDER, HEIGHT_TEXT } from "@/features/design/annex/moduleHeight";
import type { UseCase } from "../uses";

/** Benefits b1…b5 that exist for this use (3–5 per page). */
const BENEFITS = ["b1", "b2", "b3", "b4", "b5"] as const;
const P2_ITEMS = ["i1", "i2", "i3", "i4", "i5", "i6"] as const;
const P3_ITEMS = ["i1", "i2", "i3", "i4"] as const;

const card = "rounded-[16px] border border-brand-bone-300 bg-white p-6";
const h2 = "mb-4 text-xl font-bold tracking-heading text-brand-charcoal";

/**
 * 6.04 — marketing sections of an E1 annex use page: benefits, recommended
 * height (heights and routes from moduleHeight.ts), documentation package
 * (P2 / P3) and the add-ons that fit (annexAddons.ts). Texts: showcase.annexPage
 * and showcase.uses.<slug> in the messages JSON.
 */
export default function AnnexUseSections({ use }: { use: UseCase }) {
  const t = useTranslations("showcase");
  const lang = uiLocale(useLocale());
  const kind = use.annex;
  if (!kind) return null;
  const type = annexType(kind);
  const heights = type?.lowModuleOk === false ? HEIGHT_ORDER.filter((v) => v !== "low") : HEIGHT_ORDER;
  const addons = addonsFor(kind);
  const k = (key: string) => `uses.${use.slug}.${key}`;

  return (
    <>
      <section className="px-4 py-10">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
          <div className={card}>
            <h2 className={h2}>{t("annexPage.benefitsTitle")}</h2>
            <ul className="space-y-2 text-sm leading-relaxed text-brand-gray">
              {BENEFITS.filter((b) => t.has(k(b))).map((b) => (
                <li key={b} className="flex gap-2">
                  <span className="text-brand-olive-700">✓</span>
                  {t(k(b))}
                </li>
              ))}
            </ul>
          </div>
          <div className={card}>
            <h2 className={h2}>{t("annexPage.heightTitle")}</h2>
            <p className="mb-4 text-sm leading-relaxed text-brand-gray">{t(k("height"))}</p>
            <ul className="space-y-2 text-sm">
              {heights.map((v) => (
                <li
                  key={v}
                  className={`flex flex-wrap items-center gap-2 rounded-[10px] border px-3 py-2 ${
                    v === use.height ? "border-brand-olive-700 bg-brand-olive-100" : "border-brand-bone-300"
                  }`}
                >
                  <span className="text-brand-charcoal">{HEIGHT_TEXT[v][lang]}</span>
                  {v === use.height && (
                    <span className="rounded-full bg-brand-olive-700 px-2 py-0.5 text-[11px] font-semibold text-white">
                      {t("annexPage.recommended")}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="px-4 py-10">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
          <div className={card}>
            <h2 className={h2}>{t("annexPage.packageTitle")}</h2>
            <p className="mb-4 text-sm font-semibold leading-relaxed text-brand-charcoal">{t(k("pkg"))}</p>
            <h3 className="mb-2 text-sm font-bold text-brand-charcoal">{t("annexPage.p2Title")}</h3>
            <ul className="mb-4 list-disc space-y-1 pl-5 text-sm leading-relaxed text-brand-gray">
              {P2_ITEMS.map((i) => <li key={i}>{t(`annexPage.p2.${i}`)}</li>)}
            </ul>
            <h3 className="mb-2 text-sm font-bold text-brand-charcoal">{t("annexPage.p3Title")}</h3>
            <ul className="mb-4 list-disc space-y-1 pl-5 text-sm leading-relaxed text-brand-gray">
              {P3_ITEMS.map((i) => <li key={i}>{t(`annexPage.p3.${i}`)}</li>)}
            </ul>
            <p className="text-xs leading-relaxed text-brand-gray">{t("annexPage.packageNote")}</p>
          </div>
          <div className={card}>
            <h2 className={h2}>{t("annexPage.addonsTitle")}</h2>
            <ul className="mb-4 space-y-3 text-sm leading-relaxed">
              {addons.map((a) => (
                <li key={a.id}>
                  <p className="font-semibold text-brand-charcoal">
                    {a.label[lang]}
                    {a.routeNote && <span aria-hidden="true" className="ml-1 text-amber-700">*</span>}
                  </p>
                  <p className="text-brand-gray">{a.about[lang]}</p>
                  {a.routeNote && (
                    <p className="mt-1 text-xs text-amber-900">
                      * {t("annexPage.addonsRoute")} {a.routeNote[lang]}
                    </p>
                  )}
                </li>
              ))}
            </ul>
            <p className="text-xs leading-relaxed text-brand-gray">{t("annexPage.addonsNote")}</p>
          </div>
        </div>
      </section>
    </>
  );
}
