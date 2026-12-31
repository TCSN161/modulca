import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import AuthForm from "@/features/auth/components/AuthForm";
import { SITE_URL } from "@/shared/lib/schema";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("system");
  return {
    title: t("titles.register"),
    description: t("registerDescription"),
    alternates: { canonical: `${SITE_URL}/register` },
  };
}

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
