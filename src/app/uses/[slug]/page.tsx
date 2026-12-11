import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import UsePage from "@/features/showcase/components/UsePage";
import { USE_CASES, findUse, imagePath } from "@/features/showcase/uses";

export function generateStaticParams() {
  return USE_CASES.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const use = findUse(slug);
  if (!use) return {};
  const t = await getTranslations("showcase");
  // 6.04: a meta title / description of its own per use (fallback: name / intro)
  const key = (k: string) => `uses.${use.slug}.${k}`;
  const title = t.has(key("metaTitle")) ? t(key("metaTitle")) : t(key("name"));
  const description = t.has(key("metaDescription")) ? t(key("metaDescription")) : t(key("intro"));
  return {
    title,
    description,
    alternates: { canonical: `https://www.modulca.eu/uses/${use.slug}` },
    openGraph: { title, description, ...(use.render ? { images: [{ url: imagePath(use.slug), width: 1600, height: 1200 }] } : {}) },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const use = findUse(slug);
  if (!use) notFound();
  return <UsePage use={use} />;
}
