import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";

const META: Record<"title" | "description", Record<Locale, string>> = {
  title: {
    en: "Practical building guides",
    ro: "Ghiduri practice de construcție",
    nl: "Praktische bouwgidsen",
  },
  description: {
    en: "Step-by-step guides: preparing the site, papers, choosing the builder and checking the work.",
    ro: "Ghiduri pas cu pas: pregătirea terenului, acte, alegerea constructorului și verificarea lucrărilor.",
    nl: "Gidsen stap voor stap: het terrein voorbereiden, papieren, de aannemer kiezen en het werk controleren.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = (await getLocale()) as Locale;
  return { title: { absolute: `${META.title[lang]} | ModulCA` }, description: META.description[lang] };
}

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
