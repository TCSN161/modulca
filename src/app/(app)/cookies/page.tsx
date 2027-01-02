import type { Metadata } from "next";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import ChangeConsentButton from "@/shared/components/ChangeConsentButton";

/** Measured on the live site, 29 Dec 2026: nothing chosen, "Refuz", "Accept". Names as the browser shows them. */
const ESSENTIAL = [
  { id: "auth", names: ["modulca-auth-active"] },
  { id: "locale", names: ["modulca-locale"] },
  { id: "stripe", names: ["__stripe_mid", "__stripe_sid"] },
];
const ANALYTICS = [
  { id: "ga", names: ["_ga", "_ga_<ID>"] },
  { id: "clarity", names: ["_clck", "_clsk"] },
  { id: "ms", names: ["MUID", "MR", "SM", "SRM_B", "ANONCHK"] },
];

function CookieTable({ rows }: { rows: { id: string; names: string[] }[] }) {
  const t = useTranslations("legal.cookies");
  const cell = "p-2 border border-brand-bone-300/60 text-left align-top";
  return (
    <div className="overflow-x-auto mt-3">
      <table className="w-full border-collapse text-xs">
        <thead className="bg-brand-bone-200">
          <tr>{["cookie", "source", "purpose", "duration"].map((k) => <th key={k} className={cell}>{t(`table.${k}`)}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map(({ id, names }) => (
            <tr key={id}>
              <td className={cell}>{names.map((x) => <code key={x} className="block break-all">{x}</code>)}</td>
              {["source", "purpose", "duration"].map((k) => <td key={k} className={cell}>{t(`rows.${id}.${k}`)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("legal.cookies");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function CookiesPage() {
  const t = useTranslations("legal.cookies");
  const tCommon = useTranslations("legal.common");
  const lastUpdated = t("date");

  return (
    <div className="min-h-screen bg-brand-bone-100">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-brand-bone-300/60 bg-white/95 backdrop-blur-md px-4 md:px-8">
        <Link href="/" className="text-lg font-bold text-brand-charcoal tracking-tight">
          Modul<span className="text-brand-olive-700">CA</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-brand-gray">
          <Link href="/" className="hover:text-brand-olive-700 transition-colors">{tCommon("home")}</Link>
          <Link href="/privacy" className="hover:text-brand-olive-700 transition-colors">{tCommon("privacy")}</Link>
          <Link href="/terms" className="hover:text-brand-olive-700 transition-colors">{tCommon("terms")}</Link>
        </nav>
      </header>

      <main className="max-w-3xl mx-auto px-4 md:px-8 py-12">
        <h1 className="text-2xl font-bold text-brand-charcoal mb-2">{t("title")}</h1>
        <p className="text-sm text-brand-gray mb-8">{tCommon("lastUpdated")} {lastUpdated}</p>

        <div className="space-y-8 text-sm text-brand-gray leading-relaxed">
          <p>{t("intro")}</p>
          <Section title={t("essential.title")}>
            <p>{t("essential.text")}</p>
            <CookieTable rows={ESSENTIAL} />
          </Section>
          <Section title={t("analytics.title")}>
            <p>{t("analytics.text")}</p>
            <CookieTable rows={ANALYTICS} />
          </Section>
          <Section title={t("always.title")}>
            <ul className="list-disc pl-5 space-y-1">
              <li>{t("always.vercel")}</li>
              <li>{t("always.sentry")}</li>
            </ul>
          </Section>
          <Section title={t("storage.title")}>
            <p>{t("storage.text")}</p>
          </Section>
          <Section title={t("change.title")}>
            <p>{t("change.text")}</p>
            <ChangeConsentButton label={t("change.button")} />
          </Section>
          <Section title={t("questions.title")}>
            <p>
              {t("questions.text", { email: "privacy@modulca.eu" })}{" "}
              <Link href="/privacy" className="text-brand-olive-700 underline">{t("questions.link")}</Link>.
            </p>
          </Section>
        </div>
      </main>

      <footer className="border-t border-brand-bone-300/60 bg-brand-bone-100 py-8">
        <div className="max-w-3xl mx-auto px-4 flex items-center justify-between text-xs text-brand-gray">
          <span>{tCommon("beta")}</span>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-brand-olive-700 transition-colors">{tCommon("home")}</Link>
            <Link href="/terms" className="hover:text-brand-olive-700 transition-colors">{tCommon("terms")}</Link>
            <Link href="/privacy" className="hover:text-brand-olive-700 transition-colors">{tCommon("privacy")}</Link>
            <Link href="/cookies" className="hover:text-brand-olive-700 transition-colors font-semibold text-brand-olive-700">{tCommon("cookies")}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-base font-bold text-brand-charcoal mb-2">{title}</h2>
      {children}
    </section>
  );
}
