import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import UsePage from "@/features/showcase/components/UsePage";
import BusinessUsePage from "@/features/showcase/components/BusinessUsePage";
import { BUSINESS_USES, businessImagePath, findBusinessUse } from "@/features/showcase/business";
import { USE_CASES, findUse, imagePath } from "@/features/showcase/uses";

export function generateStaticParams() {
  return [...USE_CASES, ...BUSINESS_USES].map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = await getTranslations("showcase");
  const business = findBusinessUse(slug);
  if (business) {
    const title = t(`business.items.${slug}.metaTitle`);
    const description = t(`business.items.${slug}.metaDescription`);
    const url = businessImagePath(slug, business.pictures[0]);
    return {
      title,
      description,
      alternates: { canonical: `https://www.modulca.eu/uses/${slug}` },
      openGraph: { title, description, images: [{ url, width: 1280, height: 720 }] },
    };
  }
  const use = findUse(slug);
  if (!use) return {};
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
  const business = findBusinessUse(slug);
  if (business) return <BusinessUsePage use={business} />;
  const use = findUse(slug);
  if (!use) notFound();
  return <UsePage use={use} />;
}
