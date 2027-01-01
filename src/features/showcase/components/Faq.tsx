import Link from "@/shared/components/SiteLink";
import { useTranslations } from "next-intl";

export const HOME_FAQ_KEYS = ["permit", "foundation", "time", "price", "included", "ways", "built"] as const;

export default function Faq({ keys = HOME_FAQ_KEYS }: { keys?: readonly (typeof HOME_FAQ_KEYS)[number][] }) {
  const t = useTranslations("showcase.faq");
  return (
    <section id="faq" className="scroll-mt-20 bg-brand-bone-200 px-4 py-16 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <h2 className="mb-8 text-2xl font-bold tracking-heading text-brand-charcoal sm:text-3xl">{t("title")}</h2>
        <div className="space-y-3">
          {keys.map((k) => (
            <details key={k} className="group rounded-[12px] border border-brand-bone-300 bg-white px-5 py-4">
              <summary className="-mx-5 -my-4 flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-brand-charcoal sm:text-base">
                {t(`${k}.q`)}
                <span aria-hidden="true" className="text-xl leading-none text-brand-olive-700 group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-brand-gray">{t(`${k}.a`)}</p>
            </details>
          ))}
        </div>
        <Link href="/faq" className="mt-5 inline-block py-1 text-sm font-semibold text-brand-olive-700 hover:underline">
          {t("all")}
        </Link>
      </div>
    </section>
  );
}
