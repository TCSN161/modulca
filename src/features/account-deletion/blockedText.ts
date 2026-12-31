import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";

/** Shown at sign-in when Supabase refuses a blocked account (code `user_banned`). */
export const ACCOUNT_BLOCKED_TEXT: Record<Locale, string> = {
  ro: "Contul este închis. Dacă ai cerut ștergerea lui, îl poți recupera în 30 de zile: scrie-ne la privacy@modulca.eu.",
  en: "This account is closed. If you asked us to delete it, you can get it back within 30 days: write to privacy@modulca.eu.",
  nl: "Dit account is gesloten. Heb je om verwijdering gevraagd, dan kun je het binnen 30 dagen terugkrijgen: mail naar privacy@modulca.eu.",
};

/** In the language of the open page (<html lang>). */
export function accountBlockedText(): string {
  const lang = typeof document === "undefined" ? "" : document.documentElement.lang;
  return ACCOUNT_BLOCKED_TEXT[lang as Locale] ?? ACCOUNT_BLOCKED_TEXT[DEFAULT_LOCALE];
}

/** Google sign-in reports the refusal in the address of /auth/callback (query or hash). */
export function isBlockedCallback(search: string, hash: string): boolean {
  return [search.replace(/^\?/, ""), hash.replace(/^#/, "")].some((part) => {
    const p = new URLSearchParams(part);
    return p.get("error_code") === "user_banned" || /user is banned/i.test(p.get("error_description") ?? "");
  });
}
