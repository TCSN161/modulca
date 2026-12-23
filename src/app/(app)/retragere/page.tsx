import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import Footer from "@/features/shared/components/Footer";
import SiteHeader from "@/features/showcase/components/SiteHeader";
import WithdrawalForm from "@/features/withdrawal/components/WithdrawalForm";
import { WITHDRAWAL_PATH } from "@/features/withdrawal/contracts";
import { WITHDRAWAL_UI as T } from "@/features/withdrawal/i18n";
import { SITE_URL } from "@/shared/lib/schema";

export async function generateMetadata(): Promise<Metadata> {
  const lang = (await getLocale()) as Locale;
  return {
    title: T.metaTitle[lang],
    description: T.metaDescription[lang],
    alternates: { canonical: `${SITE_URL}${WITHDRAWAL_PATH}` },
  };
}

/** Online withdrawal function (OUG 34/2014 art. 11^1). Must stay reachable without an account. */
export default async function WithdrawalPage() {
  const lang = (await getLocale()) as Locale;

  return (
    <div className="min-h-screen bg-brand-bone-100">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
        <h1 className="text-3xl font-bold tracking-heading text-brand-charcoal sm:text-4xl">{T.title[lang]}</h1>
        <p className="mt-3 text-sm leading-relaxed text-brand-gray sm:text-base">{T.intro[lang]}</p>
        <p className="mt-2 text-sm leading-relaxed text-brand-gray">{T.exception[lang]}</p>
        <section className="mt-8 rounded-[16px] border border-brand-bone-300 bg-white p-5 sm:p-8">
          <h2 className="mb-4 text-xl font-bold tracking-heading text-brand-charcoal">{T.formTitle[lang]}</h2>
          <WithdrawalForm />
        </section>
      </main>
      <div className="md:hidden"><Footer /></div>
    </div>
  );
}
