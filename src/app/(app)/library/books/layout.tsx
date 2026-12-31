import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";

const META: Record<"title" | "description", Record<Locale, string>> = {
  title: {
    en: "Architecture books and references",
    ro: "Cărți și surse de arhitectură",
    nl: "Architectuurboeken en bronnen",
  },
  description: {
    en: "Architecture books, standards and laws: which ones you can read free online and which ones to buy.",
    ro: "Cărți de arhitectură, norme și legi: pe care le citești gratuit online și pe care merită să le cumperi.",
    nl: "Architectuurboeken, normen en wetten: welke je gratis online leest en welke je beter koopt.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = (await getLocale()) as Locale;
  return { title: { absolute: `${META.title[lang]} | ModulCA` }, description: META.description[lang] };
}

export default function BooksLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
