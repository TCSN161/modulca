import type { Metadata } from "next";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { TERMS, TERMS_SECTIONS } from "./content";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("legal.terms");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function TermsPage() {
  const t = useTranslations("legal.terms");
  const tCommon = useTranslations("legal.common");
  const content = TERMS[useLocale()] ?? TERMS.en;
  const lastUpdated = t("lastUpdatedDate"); // terms have their own date

  return (
    <div className="min-h-screen bg-brand-bone-100">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-brand-bone-300/60 bg-white/95 backdrop-blur-md px-4 md:px-8">
        <Link href="/" className="text-lg font-bold text-brand-charcoal tracking-tight">
          Modul<span className="text-brand-olive-700">CA</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-brand-gray">
          <Link href="/" className="hover:text-brand-olive-700 transition-colors">{tCommon("home")}</Link>
          <Link href="/privacy" className="hover:text-brand-olive-700 transition-colors">{tCommon("privacy")}</Link>
        </nav>
      </header>

      <main className="max-w-3xl mx-auto px-4 md:px-8 py-12">
        <h1 className="text-2xl font-bold text-brand-charcoal mb-2">{t("title")}</h1>
        <p className="text-sm text-brand-gray mb-8">{tCommon("lastUpdated")} {lastUpdated}</p>

        <div className="space-y-8 text-sm text-brand-gray leading-relaxed">
          {TERMS_SECTIONS.map((id) => (
            <Section key={id} title={t(`sections.${id}.title`)}>
              <Lines lines={content[id]} />
            </Section>
          ))}
        </div>
      </main>

      <footer className="border-t border-brand-bone-300/60 bg-brand-bone-100 py-8">
        <div className="max-w-3xl mx-auto px-4 flex items-center justify-between text-xs text-brand-gray">
          <span>{tCommon("beta")}</span>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-brand-olive-700 transition-colors">{tCommon("home")}</Link>
            <Link href="/terms" className="hover:text-brand-olive-700 transition-colors font-semibold text-brand-olive-700">{tCommon("terms")}</Link>
            <Link href="/privacy" className="hover:text-brand-olive-700 transition-colors">{tCommon("privacy")}</Link>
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

/** **bold** and [label](address) inside a line. */
function inline(text: string): React.ReactNode[] {
  return text.split(/(\*\*.+?\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return part;
    const className = "text-brand-olive-700 underline";
    return link[2].startsWith("/")
      ? <Link key={i} href={link[2]} className={className}>{link[1]}</Link>
      : <a key={i} href={link[2]} className={className}>{link[1]}</a>;
  });
}

/** Neighbouring "- " lines become one list, "~ " is small print, the rest are paragraphs. */
function Lines({ lines }: { lines: string[] }) {
  const blocks: React.ReactNode[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith("- ")) {
      const start = i;
      while (lines[i + 1]?.startsWith("- ")) i++;
      blocks.push(
        <ul key={start} className="list-disc pl-5 space-y-1">
          {lines.slice(start, i + 1).map((l) => <li key={l}>{inline(l.slice(2))}</li>)}
        </ul>,
      );
    } else if (lines[i].startsWith("~ ")) {
      blocks.push(<p key={i} className="text-xs">{inline(lines[i].slice(2))}</p>);
    } else blocks.push(<p key={i}>{inline(lines[i])}</p>);
  }
  return <div className="space-y-2">{blocks}</div>;
}
