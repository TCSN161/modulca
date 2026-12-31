import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Link from "@/shared/components/SiteLink";
import { ANNEX_START_HREF } from "@/features/showcase/links";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("system.notFound");
  return { title: t("metaTitle"), description: t("metaDescription"), robots: { index: false, follow: false } };
}

const HELPFUL_LINKS = [
  { id: "concepts", href: "/portfolio" },
  { id: "pricing", href: "/pricing" },
  { id: "faq", href: "/faq" },
  { id: "contact", href: "/contact" },
];

export default async function NotFound() {
  const t = await getTranslations("system.notFound");
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-bone-100 px-4 py-16">
      <div className="max-w-xl text-center">
        {/* Logo */}
        <Link href="/" className="mb-8 inline-block">
          <span className="text-2xl font-bold tracking-heading text-brand-charcoal">
            Modul<span className="text-brand-amber-500">CA</span>
          </span>
        </Link>

        {/* 404 illustration */}
        <div className="relative mb-8">
          <div className="flex items-center justify-center gap-2">
            <div className="flex h-20 w-20 items-center justify-center rounded-lg border-2 border-brand-teal-300 bg-brand-teal-100">
              <span className="text-3xl font-bold text-brand-teal-800">4</span>
            </div>
            <div className="flex h-20 w-20 items-center justify-center rounded-lg border-2 border-dashed border-brand-amber-400 bg-brand-amber-100">
              <span className="text-2xl text-brand-amber-500">?</span>
            </div>
            <div className="flex h-20 w-20 items-center justify-center rounded-lg border-2 border-brand-teal-300 bg-brand-teal-100">
              <span className="text-3xl font-bold text-brand-teal-800">4</span>
            </div>
          </div>
          <p className="mt-2 text-xs uppercase tracking-widest text-brand-gray">
            {t("badge")}
          </p>
        </div>

        <h1 className="mb-2 text-2xl font-bold tracking-heading text-brand-charcoal md:text-3xl">
          {t("title")}
        </h1>
        <p className="mb-8 text-sm text-brand-gray md:text-base">
          {t("text")}
        </p>

        <div className="mb-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="rounded-lg bg-brand-charcoal px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-charcoal/90"
          >
            {t("home")}
          </Link>
          <Link
            href={ANNEX_START_HREF}
            className="rounded-lg border border-brand-bone-300 bg-white px-6 py-3 text-sm font-semibold text-brand-charcoal transition-colors hover:bg-brand-bone-100"
          >
            {t("start")}
          </Link>
        </div>

        {/* Popular links — helps both users and search crawlers */}
        <div className="border-t border-brand-bone-300/60 pt-8">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-brand-gray">
            {t("more")}
          </p>
          <div className="grid grid-cols-2 gap-3">
            {HELPFUL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg border border-brand-bone-300/60 bg-white p-3 text-left transition-colors hover:border-brand-amber-400"
              >
                <div className="text-sm font-semibold text-brand-charcoal">
                  {t(`links.${link.id}.label`)}
                </div>
                <div className="text-xs text-brand-gray">{t(`links.${link.id}.desc`)}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
