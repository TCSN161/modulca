import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import HomePage from "@/features/showcase/components/HomePage";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("showcase.meta");
  return { title: { absolute: t("title") }, description: t("description") };
}

export default function Page() {
  return <HomePage />;
}
