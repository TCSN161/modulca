/**
 * BUG-B2-04 — beta promo expiry email texts, RO / EN / NL.
 *
 * ✅ APPROVED by Costin on 2026-12-03 (with the "projects stay saved" sentence). Nothing is sent while PROMO_EXPIRY_TEMPLATES_APPROVED is false,
 * even with PROMO_EXPIRY_EMAILS=1 (see decideMode in promoExpiry.ts). After Costin approves (or edits)
 * the texts below, set the constant to true in the same commit as the final texts.
 */

import type { PromoEmailCandidate, PromoEmailKind, PromoLocale } from "./promoExpiry";

/** Flip to true ONLY after Costin approves the texts below (commit message must say so). */
export const PROMO_EXPIRY_TEMPLATES_APPROVED = true; // approved by Costin 2026-12-03

const BRAND_TEAL = "#115e59";
const BRAND_AMBER = "#f59e0b";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://www.modulca.eu";

interface Text {
  subject: string;
  greeting: (name: string | null) => string;
  body: (daysLeft: number, endDate: string) => string;
  cta: string;
  /** Optional second paragraph + link to /dashboard/active-projects?before=1 (decision 8, approved by Costin 2026-12-04). */
  choose?: { text: string; link: string };
  footer: string;
}

const DATE_LOCALE: Record<PromoLocale, string> = { ro: "ro-RO", en: "en-GB", nl: "nl-NL" };

export const PROMO_EXPIRY_TEXTS: Record<PromoEmailKind, Record<PromoLocale, Text>> = {
  "7d": {
    ro: {
      subject: "Accesul tău Premium din beta ModulCA se încheie în curând",
      greeting: (n) => (n ? `Bună, ${n},` : "Bună,"),
      body: (d, end) =>
        `Mai ai ${d} ${d === 1 ? "zi" : "zile"} de acces Premium gratuit în beta ModulCA (până pe ${end}). ` +
        "După această dată contul tău rămâne activ pe planul gratuit Explorer, iar proiectele tale rămân salvate în cont. Dacă vrei să păstrezi funcțiile Premium, poți alege un plan oricând.",
      cta: "Vezi planurile",
      choose: {
        text: "Dacă ai mai mult de 2 proiecte, poți alege de acum care rămân active pe planul gratuit. Celelalte rămân salvate și blocate, nu șterse.",
        link: "Alege proiectele active",
      },
      footer: "Îți mulțumim că testezi ModulCA în beta.",
    },
    en: {
      subject: "Your ModulCA beta Premium access ends soon",
      greeting: (n) => (n ? `Hi ${n},` : "Hi,"),
      body: (d, end) =>
        `You have ${d} ${d === 1 ? "day" : "days"} of free Premium access left in the ModulCA beta (until ${end}). ` +
        "After that your account stays active on the free Explorer plan and your projects stay saved in your account. To keep the Premium features, you can pick a plan at any time.",
      cta: "See the plans",
      choose: {
        text: "If you have more than 2 projects, you can already choose which ones stay active on the free plan. The others stay saved and locked, not deleted.",
        link: "Choose your active projects",
      },
      footer: "Thank you for testing ModulCA in beta.",
    },
    nl: {
      subject: "Je Premium-toegang in de ModulCA-bèta eindigt binnenkort",
      greeting: (n) => (n ? `Hallo ${n},` : "Hallo,"),
      body: (d, end) =>
        `Je hebt nog ${d} ${d === 1 ? "dag" : "dagen"} gratis Premium-toegang in de ModulCA-bèta (tot ${end}). ` +
        "Daarna blijft je account actief op het gratis Explorer-abonnement en blijven je projecten bewaard in je account. Wil je de Premium-functies houden, dan kun je op elk moment een abonnement kiezen.",
      cta: "Bekijk de abonnementen",
      choose: {
        text: "Heb je meer dan 2 projecten, dan kun je nu al kiezen welke actief blijven op het gratis abonnement. De andere blijven bewaard en vergrendeld, niet verwijderd.",
        link: "Kies je actieve projecten",
      },
      footer: "Bedankt dat je ModulCA in de bèta test.",
    },
  },
  "0d": {
    ro: {
      subject: "Perioada Premium din beta ModulCA s-a încheiat",
      greeting: (n) => (n ? `Bună, ${n},` : "Bună,"),
      body: (_d, end) =>
        `Accesul Premium gratuit din beta ModulCA s-a încheiat pe ${end}. Contul tău este acum pe planul gratuit Explorer, iar proiectele tale rămân salvate în cont. ` +
        "Poți trece la un plan plătit oricând, din pagina de planuri.",
      cta: "Vezi planurile",
      footer: "Îți mulțumim că ai testat ModulCA în beta.",
    },
    en: {
      subject: "Your ModulCA beta Premium period has ended",
      greeting: (n) => (n ? `Hi ${n},` : "Hi,"),
      body: (_d, end) =>
        `Your free Premium access in the ModulCA beta ended on ${end}. Your account is now on the free Explorer plan and your projects stay saved in your account. ` +
        "You can move to a paid plan at any time from the plans page.",
      cta: "See the plans",
      footer: "Thank you for testing ModulCA in beta.",
    },
    nl: {
      subject: "Je Premium-periode in de ModulCA-bèta is afgelopen",
      greeting: (n) => (n ? `Hallo ${n},` : "Hallo,"),
      body: (_d, end) =>
        `Je gratis Premium-toegang in de ModulCA-bèta is op ${end} afgelopen. Je account staat nu op het gratis Explorer-abonnement en je projecten blijven bewaard in je account. ` +
        "Je kunt op elk moment overstappen naar een betaald abonnement via de abonnementenpagina.",
      cta: "Bekijk de abonnementen",
      footer: "Bedankt dat je ModulCA in de bèta hebt getest.",
    },
  },
};

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function section(t: Text, c: PromoEmailCandidate, locale: PromoLocale): string {
  const end = new Date(c.expiresAt).toLocaleDateString(DATE_LOCALE[locale], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return `
    <p style="font-size:15px;color:#111827;margin:0 0 12px;">${esc(t.greeting(c.displayName))}</p>
    <p style="font-size:15px;color:#374151;line-height:1.6;margin:0 0 20px;">${esc(t.body(c.daysLeft, end))}</p>
    <a href="${APP_URL}/pricing" style="display:inline-block;background:${BRAND_TEAL};color:#ffffff;text-decoration:none;padding:10px 20px;border-radius:8px;font-size:14px;font-weight:600;">${esc(t.cta)}</a>${
      t.choose
        ? `
    <p style="font-size:14px;color:#374151;line-height:1.6;margin:20px 0 8px;">${esc(t.choose.text)}</p>
    <a href="${APP_URL}/dashboard/active-projects?before=1" style="font-size:14px;color:${BRAND_TEAL};font-weight:600;">${esc(t.choose.link)}</a>`
        : ""
    }
    <p style="font-size:13px;color:#6b7280;margin:20px 0 0;">${esc(t.footer)}</p>`;
}

/** Subject + HTML. Unknown locale → RO, EN and NL in one email (subject RO / EN). */
export function renderPromoExpiryEmail(c: PromoEmailCandidate): { subject: string; html: string } {
  const texts = PROMO_EXPIRY_TEXTS[c.kind];
  const locales: PromoLocale[] = c.locale ? [c.locale] : ["ro", "en", "nl"];
  const subject = c.locale ? texts[c.locale].subject : `${texts.ro.subject} / ${texts.en.subject}`;
  const body = locales
    .map((l) => section(texts[l], c, l))
    .join('<hr style="border:none;border-top:1px solid #e5e7eb;margin:28px 0;">');
  const html = `<!DOCTYPE html><html lang="${c.locale ?? "ro"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f9fafb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;padding:40px 20px;"><tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;">
<tr><td style="background:${BRAND_TEAL};padding:24px 32px;"><span style="font-size:22px;font-weight:bold;color:#ffffff;">Modul</span><span style="font-size:22px;font-weight:bold;color:${BRAND_AMBER};">CA</span></td></tr>
<tr><td style="padding:32px;">${body}</td></tr>
</table></td></tr></table></body></html>`;
  return { subject, html };
}
