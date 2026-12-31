import { pageTitle } from "@/i18n/pageTitle";
import { SITE_URL } from "@/shared/lib/schema";

export const generateMetadata = pageTitle("system.titles.dashboard", {
  alternates: { canonical: `${SITE_URL}/dashboard` },
  robots: { index: false, follow: false },
});

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
