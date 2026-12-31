import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import AuthForm from "@/features/auth/components/AuthForm";
import { SITE_URL } from "@/shared/lib/schema";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("system");
  return {
    title: t("titles.login"),
    description: t("loginDescription"),
    alternates: { canonical: `${SITE_URL}/login` },
    robots: { index: false, follow: true },
  };
}

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
