/** The visitor's choice in the cookie banner. One place for the key, shared by Analytics and the funnel events. */
const CONSENT_KEY = "modulca-analytics-consent";

export type Consent = "granted" | "denied" | null;

export function getStoredConsent(): Consent {
  if (typeof window === "undefined") return null;
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null; // storage blocked = no consent
  }
}

export function storeConsent(c: "granted" | "denied"): void {
  try {
    localStorage.setItem(CONSENT_KEY, c);
  } catch { /* storage blocked: the banner asks again next time */ }
}

/** Forget the choice and delete the statistics cookies on our own domain (GA and Clarity set them on .modulca.eu). */
export function clearConsent(): void {
  try {
    localStorage.removeItem(CONSENT_KEY);
  } catch { /* storage blocked: nothing was stored */ }
  const host = window.location.hostname.replace(/^www\./, "");
  for (const pair of document.cookie.split(";")) {
    const name = pair.split("=")[0].trim();
    if (!/^(_ga|_clck|_clsk)/.test(name)) continue;
    for (const domain of ["", `; domain=.${host}`]) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}
