import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/config";
import {
  faqPageSchema,
  productOfferSchema,
  breadcrumbListSchema,
  jsonLdScript,
  SITE_URL,
} from "@/shared/lib/schema";

const META: Record<"title" | "description", Record<Locale, string>> = {
  title: { en: "Prices", ro: "Prețuri", nl: "Prijzen" },
  description: {
    en: "Building one annex: packages paid once (coming soon). Designing often: subscriptions from €19.99 a month. The account is free.",
    ro: "Construiești o anexă: pachete plătite o singură dată (în curând). Proiectezi des: abonamente de la 19,99 € pe lună. Contul e gratuit.",
    nl: "Eén bijgebouw bouwen: pakketten die je één keer betaalt (binnenkort). Vaak ontwerpen: abonnementen vanaf € 19,99 per maand. Het account is gratis.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = (await getLocale()) as Locale;
  return {
    title: META.title[lang],
    description: META.description[lang],
    alternates: { canonical: `${SITE_URL}/pricing` },
  };
}

/* ── Structured data — Product offers + page FAQ ────────────── */

const PRICING_FAQ = [
  {
    question: "Do I need a subscription to buy the package?",
    answer:
      "No. The free account is enough. The package is paid separately, once, for one project. It is not on sale yet.",
  },
  {
    question: "Can I switch plans anytime?",
    answer:
      "Yes. Upgrade or downgrade at any time. Changes take effect immediately, and billing is prorated.",
  },
  {
    question: "What is the Beta bonus?",
    answer:
      "Accounts created until 31 January 2027 get 3 months of Premium features for free. From 1 February 2027 a new account gets 1 month. No card needed. Afterwards you can upgrade or continue with the free Explorer plan.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "Credit and debit cards via Stripe. Invoicing is available on the Architect and Constructor plans.",
  },
  {
    question: "What is the Constructor plan?",
    answer:
      "For companies that work on many large projects: up to 200 modules per project, unlimited projects and AI images with no monthly limit (at most 100 a day).",
  },
  {
    question: "Do yearly plans offer a discount?",
    answer:
      "Yes. Yearly pricing is effectively ~2 months free — Premium €199/year (vs €239.88 monthly), Architect €499/year, Constructor €1499/year.",
  },
];

const PRODUCT_SCHEMAS = [
  productOfferSchema({
    name: "Premium",
    description: "10 saved projects, 50 AI images a month, a more detailed AI consultant, PDF export and full library articles.",
    priceMonthly: 19.99,
    priceYearly: 199,
  }),
  productOfferSchema({
    name: "Architect",
    description: "For professionals: unlimited projects, up to 50 modules per project, 200 AI images a month and regulations from every country in the library.",
    priceMonthly: 49.99,
    priceYearly: 499,
  }),
  productOfferSchema({
    name: "Constructor",
    description: "For companies: up to 200 modules per project, unlimited projects and AI images with no monthly limit (at most 100 a day).",
    priceMonthly: 149.90,
    priceYearly: 1499,
  }),
];

const BREADCRUMBS = breadcrumbListSchema([
  { name: "Home", url: SITE_URL },
  { name: "Pricing", url: `${SITE_URL}/pricing` },
]);

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(faqPageSchema(PRICING_FAQ)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(BREADCRUMBS) }}
      />
      {PRODUCT_SCHEMAS.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(schema) }}
        />
      ))}
      {children}
    </>
  );
}
