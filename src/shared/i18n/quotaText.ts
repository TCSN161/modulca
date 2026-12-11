/**
 * 5.34 (QA 1.10 B3) — AI quota / render-limit texts in RO + EN + NL.
 * Pure and client-safe: the server picks the language from the request
 * (locale cookie → host → Accept-Language, same rule as the app), the client
 * from the active UI locale.
 */
import { LOCALE_COOKIE, detectLocale, type Locale } from "@/i18n/config";

type Texts = Record<Locale, string>;

const WHAT: Record<"render" | "ai_call", Texts> = {
  render: { en: "AI render", ro: "randări AI", nl: "AI-renders" },
  ai_call: { en: "AI assistant", ro: "asistent AI", nl: "AI-assistent" },
};

/** "Daily / monthly limit reached" text, e.g. "Limita zilnică de randări AI atinsă (3/zi pe Explorer)…". */
export function quotaReasonText(
  kind: "render" | "ai_call",
  exceeded: "day" | "month",
  limits: { day: number; month: number },
  tierLabel: string,
  lang: Locale,
): string {
  const what = WHAT[kind][lang];
  if (exceeded === "day") {
    const n = limits.day;
    return {
      en: `Daily ${what} limit reached (${n}/day on ${tierLabel}). Resets at 00:00 UTC.`,
      ro: `Limita zilnică de ${what} a fost atinsă (${n}/zi pe ${tierLabel}). Se resetează la 00:00 UTC (02:00 ora României).`,
      nl: `Daglimiet voor ${what} bereikt (${n}/dag op ${tierLabel}). Wordt gereset om 00:00 UTC.`,
    }[lang];
  }
  const n = limits.month;
  return {
    en: `Monthly ${what} limit reached (${n}/month on ${tierLabel}). Upgrade for more.`,
    ro: `Limita lunară de ${what} a fost atinsă (${n}/lună pe ${tierLabel}). Treci la un plan superior pentru mai multe.`,
    nl: `Maandlimiet voor ${what} bereikt (${n}/maand op ${tierLabel}). Upgrade voor meer.`,
  }[lang];
}

/** Client fallbacks when the server body has no message. */
export const RENDER_HTTP_ERRORS: Record<number, Texts> = {
  429: {
    en: "Render limit reached for your plan. Try again tomorrow or upgrade.",
    ro: "Ai atins limita de randări a planului tău. Încearcă mâine sau treci la un plan superior.",
    nl: "Renderlimiet van je abonnement bereikt. Probeer het morgen opnieuw of upgrade.",
  },
  503: {
    en: "All AI engines are busy right now. Please try again in a minute.",
    ro: "Toate motoarele AI sunt ocupate acum. Încearcă din nou peste un minut.",
    nl: "Alle AI-engines zijn nu bezet. Probeer het over een minuut opnieuw.",
  },
};

/** Language of an API request (cookie → host → Accept-Language → en). */
export function requestLocale(req: { headers: Headers }): Locale {
  const cookie = req.headers.get("cookie") ?? "";
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE}=([^;]+)`));
  return detectLocale({
    cookie: m ? decodeURIComponent(m[1]) : null,
    acceptLanguage: req.headers.get("accept-language"),
    host: req.headers.get("host"),
  });
}

/** Any UI locale string → a supported locale (en default). */
export const toLocale = (l: string | undefined): Locale => (l === "ro" || l === "nl" ? l : "en");

/** 5.34 (QA 1.10 B4) — project limit reached (auth store canCreateProject). */
export function projectLimitText(max: number, planLabel: string, lang: Locale): string {
  return {
    en: `You have ${max} active projects, the limit of the ${planLabel} plan. Delete one or upgrade to add more; locked projects stay saved.`,
    ro: `Ai ${max} proiecte active, limita planului ${planLabel}. Șterge unul sau treci la un plan superior ca să adaugi altele; proiectele blocate rămân salvate.`,
    nl: `Je hebt ${max} actieve projecten, de limiet van het ${planLabel}-abonnement. Verwijder er een of upgrade om meer toe te voegen; vergrendelde projecten blijven bewaard.`,
  }[lang];
}

/** Fallback when no reason is given. */
export const PROJECT_LIMIT_FALLBACK: Texts = {
  en: "You have reached your project limit. Upgrade your plan to create more.",
  ro: "Ai atins limita de proiecte. Treci la un plan superior ca să creezi mai multe.",
  nl: "Je hebt je projectlimiet bereikt. Upgrade je abonnement om meer te maken.",
};
