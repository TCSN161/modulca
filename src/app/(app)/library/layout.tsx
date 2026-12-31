import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";

const META: Record<"title" | "description", Record<Locale, string>> = {
  title: {
    en: "Knowledge Library",
    ro: "Bibliotecă de cunoștințe",
    nl: "Kennisbibliotheek",
  },
  description: {
    en: "Articles about garden annexes and modular building: papers, sizes, materials, costs and building rules in Romania and the Netherlands.",
    ro: "Articole despre anexe de grădină și construcții modulare: acte, dimensiuni, materiale, costuri și reguli în România și Olanda.",
    nl: "Artikelen over tuingebouwen en modulair bouwen: papieren, maten, materialen, kosten en bouwregels in Roemenië en Nederland.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = (await getLocale()) as Locale;
  return { title: META.title[lang], description: META.description[lang] };
}

export default function LibraryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
