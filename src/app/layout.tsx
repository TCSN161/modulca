import type { Metadata, Viewport } from "next";
import { Manrope, Inter } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { clientMessages } from "@/i18n/clientMessages";
import { AuthHydrator } from "@/features/auth/components/AuthHydrator";
import { Analytics } from "@/shared/components/Analytics";
import { organizationSchema, websiteSchema, jsonLdScript, SHARE_IMAGE } from "@/shared/lib/schema";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF8F5" },
    { media: "(prefers-color-scheme: dark)", color: "#1B3A4B" },
  ],
};

const SITE_URL = "https://www.modulca.eu";

const SHARE_LOCALE: Record<string, string> = { ro: "ro_RO", nl: "nl_NL", en: "en_US" };

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = [await getLocale(), await getTranslations("showcase")];
  return {
    title: { default: t("meta.title"), template: "%s | ModulCA" },
    description: t("meta.description"),
    keywords: [
      "modular construction",
      "modular home",
      "prefabricated house",
      "AI architecture",
      "home design",
      "Romania construction",
      "modular building",
      "3D home visualization",
      "building permits Romania",
      "ModulCA",
      "prefab home design",
      "sustainable housing",
      "timber frame house",
      "casa modulara",
      "constructii modulare",
      "off-site construction",
    ],
    authors: [{ name: "ModulCA" }],
    creator: "ModulCA",
    publisher: "ModulCA",
    category: "Technology",
    metadataBase: new URL(SITE_URL),
    // "./" is the address of the page itself. A fixed address here made every page
    // without its own canonical tell Google that it is a copy of the home page.
    alternates: { canonical: "./" },
    formatDetection: { telephone: false, email: false, address: false },
    // No title / description here: each page shares its own (Next.js fills them in).
    openGraph: {
      type: "website",
      locale: SHARE_LOCALE[locale],
      url: "./",
      siteName: "ModulCA",
      images: [SHARE_IMAGE],
    },
    twitter: { card: "summary_large_image" },
    other: {
      "google-site-verification": process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Locale resolved by next-intl from cookie / Accept-Language / domain
  const locale = await getLocale();
  const messages = clientMessages(await getMessages());

  return (
    <html lang={locale} className={`${manrope.variable} ${inter.variable}`}>
      <head>
        {/* Organization + WebSite Schema.org — emitted on every page for
            Google's knowledge panel + sitelinks searchbox */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationSchema()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteSchema()) }}
        />
      </head>
      <body className="min-h-screen bg-brand-bone-100 font-sans text-brand-charcoal antialiased">
        <NextIntlClientProvider messages={messages} locale={locale}>
          <AuthHydrator />
          {children}
          <Analytics />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
