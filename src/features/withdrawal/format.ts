import type { Locale } from "@/i18n/config";

const TAG: Record<Locale, string> = { ro: "ro-RO", en: "en-GB", nl: "nl-NL" };

/** Date and time of a statement, always in Romanian time and with the offset written out. */
export function formatMoment(iso: string, lang: Locale): string {
  return new Intl.DateTimeFormat(TAG[lang], {
    timeZone: "Europe/Bucharest",
    day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    timeZoneName: "shortOffset",
  }).format(new Date(iso));
}

export function formatDay(iso: string, lang: Locale): string {
  return new Intl.DateTimeFormat(TAG[lang], { timeZone: "Europe/Bucharest", day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}
