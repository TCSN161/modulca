/** Emails of the withdrawal function: the acknowledgement to the consumer and the task for the team. */
import { COMPANY } from "@/shared/config/company";
import { esc, layout, row } from "@/features/leads/emails";
import { formatDay, formatMoment } from "./format";
import { ACK_EMAIL as A, WITHDRAWAL_UI as T } from "./i18n";
import type { Withdrawal } from "./schema";

export interface Receipt {
  reference: string;
  receivedAt: string;
}

/**
 * Anyone can type any address in the form, so the acknowledgement could carry a stranger's link.
 * A zero-width space keeps the text readable and complete, but mail programs no longer make it clickable.
 */
const unlink = (s: string) => s.replace(/:\/\/|\.(?=\p{L})|@/gu, (m) => `${m}\u200B`);

const multiline = (k: string, v?: string) =>
  v ? `<tr><td style="padding:4px 16px 4px 0;color:#6b7280;vertical-align:top;">${k}</td><td style="padding:4px 0;white-space:pre-wrap;">${esc(v)}</td></tr>` : "";

export function acknowledgementEmail(w: Withdrawal, r: Receipt): { subject: string; html: string } {
  const l = w.locale;
  return {
    subject: `${A.subject[l]} (${r.reference})`,
    html: layout(l, `<p>${A.intro[l]}</p>
<div style="margin:16px 0;padding:16px;background:#f3f4f6;border-radius:8px;">
<p style="margin:0 0 12px;">${T.statement[l]}</p>
<table>${row(A.to[l], `${COMPANY.legalName}, ${COMPANY.address.full}`)}${row(A.name[l], unlink(w.name))}${row(A.contract[l], T.kinds[w.contract][l])}${multiline(A.details[l], w.details && unlink(w.details))}${row(A.email[l], w.email)}${row(T.receivedAt[l], formatMoment(r.receivedAt, l))}${row(T.reference[l], r.reference)}</table></div>
<p>${A.next[l]}</p>
<p style="font-size:12px;color:#6b7280;">${A.notYou[l]}</p>`),
  };
}

/** Always Romanian. No name or address in the subject: it is written to the server log. */
export function teamWithdrawalEmail(w: Withdrawal, r: Receipt, opts: { stored: boolean }): { subject: string; html: string } {
  const refundBy = new Date(Date.parse(r.receivedAt) + 14 * 86_400_000).toISOString();
  return {
    subject: `[Retragere] ${T.kinds[w.contract].ro} (${r.reference})`,
    html: layout("ro", `<h2 style="margin:0 0 12px;font-size:18px;">Declarație de retragere din contract</h2>
<table>${row("Nume", w.name)}${row("E-mail", w.email)}${row("Contract", T.kinds[w.contract].ro)}${multiline("Detalii", w.details)}${row("Trimisă la", formatMoment(r.receivedAt, "ro"))}${row("Nr. înregistrare", r.reference)}${row("Limba", w.locale.toUpperCase())}</table>
<p style="margin:16px 0 0;"><strong>De făcut manual:</strong> verifică plata în Stripe și data contractului, oprește abonamentul dacă e cazul și răspunde clientului. Dacă are drept de retragere, banii se rambursează cel târziu pe <strong>${formatDay(refundBy, "ro")}</strong> (OUG 34/2014, art. 13).</p>
<p style="margin:12px 0 0;font-size:12px;color:#6b7280;">Nimic nu s-a anulat și nu s-a rambursat automat. Datele sunt scrise de vizitator și nu sunt verificate.${opts.stored ? "" : " Nu s-a salvat în baza de date: acest e-mail este singura copie."}</p>`),
  };
}

/** Sent only when the acknowledgement failed: the law asks for it without undue delay, so a person must send it. */
export function ackFailedEmail(r: Receipt): { subject: string; html: string } {
  return {
    subject: `[Retragere] Confirmarea nu a plecat, trimite-o manual (${r.reference})`,
    html: layout("ro", `<p>Clientul nu a primit confirmarea de primire pentru declarația <strong>${esc(r.reference)}</strong>. Trimite-i azi, de mână, conținutul declarației, data și ora: ${esc(formatMoment(r.receivedAt, "ro"))} (OUG 34/2014, art. 11^1 alin. (7)). Datele sunt în mesajul „[Retragere]” cu același număr.</p>`),
  };
}
