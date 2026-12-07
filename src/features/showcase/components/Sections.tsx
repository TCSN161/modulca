import { useTranslations } from "next-intl";

const STEPS = ["choose", "produce", "deliver", "move"] as const;
const PRICE_ITEMS = ["modules", "foundation", "transport", "utilities", "permits", "vat"] as const;

/** Choose → produce → deliver → move in. No lead times: there is no producer yet. */
export function Steps() {
  const t = useTranslations("showcase.steps");
  return (
    <section id="how" className="scroll-mt-20 px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-3 text-2xl font-bold tracking-heading text-brand-charcoal sm:text-3xl">{t("title")}</h2>
        <p className="mb-10 max-w-2xl text-sm leading-relaxed text-brand-gray sm:text-base">{t("subtitle")}</p>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s} className="rounded-[12px] border border-brand-bone-300 bg-white p-5">
              <span className="text-3xl font-extrabold text-brand-olive-500">{i + 1}</span>
              <h3 className="mb-1 mt-3 text-base font-bold text-brand-charcoal">{t(`${s}.title`)}</h3>
              <p className="mb-3 text-xs font-semibold text-brand-olive-700">{t(`${s}.who`)}</p>
              <p className="text-sm leading-relaxed text-brand-gray">{t(`${s}.text`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** What a quote has to cover. No amounts on the public site for now. */
export function PriceIncludes() {
  const t = useTranslations("showcase.price");
  return (
    <section id="price" className="scroll-mt-20 px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-3 text-2xl font-bold tracking-heading text-brand-charcoal sm:text-3xl">{t("title")}</h2>
        <p className="mb-8 max-w-2xl text-sm leading-relaxed text-brand-gray sm:text-base">{t("subtitle")}</p>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PRICE_ITEMS.map((k) => (
            <div key={k} className="rounded-[12px] border border-brand-bone-300 bg-white p-5">
              <dt className="mb-1 text-sm font-bold text-brand-charcoal">{t(`${k}.title`)}</dt>
              <dd className="text-sm leading-relaxed text-brand-gray">{t(`${k}.text`)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
