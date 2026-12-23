/**
 * Texts of the online withdrawal function (RO + EN + NL).
 *
 * `link` and `confirm` are the labels the law prescribes, so do not reword them:
 * RO from OUG 34/2014 art. 11^1 alin. (2) and (6), EN and NL from Directive (EU) 2023/2673 art. 1 pt. 3 (art. 11a).
 * The other texts are drafts until Costin approves them.
 */
import type { Locale } from "@/i18n/config";
import type { ContractKind } from "./contracts";

type T = Record<Locale, string>;

export const WITHDRAWAL_UI = {
  link: { ro: "Retrageți-vă din contract aici", en: "Withdraw from contract here", nl: "Hier de overeenkomst herroepen" },
  confirm: { ro: "Confirmați retragerea", en: "Confirm withdrawal", nl: "Herroeping bevestigen" },

  metaTitle: { ro: "Retragere din contract", en: "Withdraw from a contract", nl: "Overeenkomst herroepen" },
  metaDescription: {
    ro: "Trimite online declarația de retragere dintr-un contract încheiat pe ModulCA. Primești confirmarea pe e-mail.",
    en: "Send your statement of withdrawal from a contract concluded on ModulCA online. You get the confirmation by email.",
    nl: "Verstuur online je verklaring om een op ModulCA gesloten overeenkomst te herroepen. Je krijgt de bevestiging per e-mail.",
  },
  title: { ro: "Retragere din contract", en: "Withdraw from a contract", nl: "Overeenkomst herroepen" },
  intro: {
    ro: "Dacă ai cumpărat ca persoană fizică pe ModulCA, te poți retrage din contract în 14 zile de la încheierea lui. Nu trebuie să spui de ce și nu ai nevoie de cont.",
    en: "If you bought on ModulCA as a consumer, you can withdraw from the contract within 14 days of concluding it. You do not have to give a reason and you do not need an account.",
    nl: "Heb je als consument iets gekocht op ModulCA, dan kun je de overeenkomst binnen 14 dagen na het sluiten herroepen. Je hoeft geen reden te geven en je hebt geen account nodig.",
  },
  exception: {
    ro: "Legea prevede și excepții, de exemplu pentru conținutul digital livrat imediat, la cererea ta. Dacă nu ești sigur, trimite declarația: o verificăm și îți răspundem.",
    en: "The law also has exceptions, for example for digital content delivered immediately at your request. If you are not sure, send the statement: we check it and reply.",
    nl: "De wet kent ook uitzonderingen, bijvoorbeeld voor digitale inhoud die op jouw verzoek direct is geleverd. Twijfel je? Verstuur de verklaring: we bekijken die en antwoorden je.",
  },

  formTitle: { ro: "Declarația de retragere", en: "Statement of withdrawal", nl: "Verklaring van herroeping" },
  statement: {
    ro: "Vă informez prin prezenta cu privire la retragerea mea din contractul de mai jos.",
    en: "I hereby give notice that I withdraw from the contract below.",
    nl: "Ik deel u hierbij mede dat ik de onderstaande overeenkomst herroep.",
  },
  name: { ro: "Numele tău", en: "Your name", nl: "Je naam" },
  contract: { ro: "Contractul din care te retragi", en: "The contract you withdraw from", nl: "De overeenkomst die je herroept" },
  pick: { ro: "Alege contractul", en: "Choose the contract", nl: "Kies de overeenkomst" },
  kinds: {
    subscription: { ro: "Abonament ModulCA", en: "ModulCA subscription", nl: "ModulCA-abonnement" },
    package: { ro: "Pachet de documentație", en: "Documentation package", nl: "Documentatiepakket" },
    other: { ro: "Alt contract", en: "Another contract", nl: "Andere overeenkomst" },
  } satisfies Record<ContractKind, T>,
  details: { ro: "Detalii despre contract (opțional)", en: "Contract details (optional)", nl: "Gegevens van de overeenkomst (optioneel)" },
  detailsNeeded: { ro: "Detalii despre contract", en: "Contract details", nl: "Gegevens van de overeenkomst" },
  detailsHint: {
    ro: "De exemplu: numărul facturii, data comenzii sau e-mailul contului, dacă este altul decât cel de mai jos.",
    en: "For example: the invoice number, the order date, or the account email if it differs from the one below.",
    nl: "Bijvoorbeeld: het factuurnummer, de besteldatum of het e-mailadres van je account, als dat anders is dan hieronder.",
  },
  email: { ro: "E-mailul la care primești confirmarea", en: "Email address for the confirmation", nl: "E-mailadres voor de bevestiging" },
  privacy: {
    ro: "Folosim datele doar ca să înregistrăm retragerea și să îți răspundem. Detalii în",
    en: "We use your details only to record the withdrawal and to reply to you. Details in the",
    nl: "We gebruiken je gegevens alleen om de herroeping te registreren en je te antwoorden. Meer in het",
  },
  alternative: {
    ro: "Poți trimite declarația și pe e-mail, la",
    en: "You can also send the statement by email to",
    nl: "Je kunt de verklaring ook mailen naar",
  },

  sentTitle: { ro: "Am primit declarația ta de retragere.", en: "We received your statement of withdrawal.", nl: "We hebben je verklaring van herroeping ontvangen." },
  sentAck: {
    ro: "Ți-am trimis confirmarea de primire la {email}. Păstreaz-o. Dacă nu o vezi, caută și în Spam.",
    en: "We sent the acknowledgement of receipt to {email}. Keep it. If you do not see it, check your spam folder.",
    nl: "We hebben de ontvangstbevestiging naar {email} gestuurd. Bewaar die. Zie je hem niet, kijk dan ook in je spammap.",
  },
  sentNoAck: {
    ro: "Declarația este înregistrată, dar e-mailul de confirmare nu a plecat încă. Ți-l trimitem noi la {email}. Până atunci, salvează sau tipărește această pagină.",
    en: "Your statement is registered, but the confirmation email has not gone out yet. We will send it to {email}. Until then, save or print this page.",
    nl: "Je verklaring is geregistreerd, maar de bevestigingsmail is nog niet verstuurd. We sturen die naar {email}. Bewaar of print tot die tijd deze pagina.",
  },
  sentNext: {
    ro: "Verificăm declarația și îți răspundem. Abonamentul și plățile nu se modifică automat prin acest formular.",
    en: "We check the statement and reply to you. This form does not change your subscription or payments automatically.",
    nl: "We bekijken de verklaring en antwoorden je. Dit formulier wijzigt je abonnement of betalingen niet automatisch.",
  },
  receivedAt: { ro: "Data și ora trimiterii", en: "Date and time sent", nl: "Datum en tijd van verzending" },
  reference: { ro: "Număr de înregistrare", en: "Reference number", nl: "Referentienummer" },
} as const;

/** The acknowledgement of receipt on a durable medium (art. 11^1 alin. (7)). */
export const ACK_EMAIL = {
  subject: {
    ro: "Confirmare de primire a retragerii din contract",
    en: "Acknowledgement of your withdrawal from the contract",
    nl: "Ontvangstbevestiging van je herroeping",
  },
  intro: {
    ro: "Am primit declarația ta de retragere din contract. Mai jos ai conținutul ei, cu data și ora la care a fost trimisă. Păstrează acest e-mail.",
    en: "We received your statement of withdrawal from the contract. Its content is below, with the date and time it was sent. Keep this email.",
    nl: "We hebben je verklaring van herroeping ontvangen. Hieronder staat de inhoud, met de datum en tijd van verzending. Bewaar deze e-mail.",
  },
  to: { ro: "Către", en: "To", nl: "Aan" },
  name: { ro: "Nume", en: "Name", nl: "Naam" },
  contract: { ro: "Contract", en: "Contract", nl: "Overeenkomst" },
  details: { ro: "Detalii", en: "Details", nl: "Gegevens" },
  email: { ro: "E-mail pentru confirmare", en: "Email for the confirmation", nl: "E-mail voor de bevestiging" },
  next: {
    ro: "Acest e-mail confirmă primirea declarației. O verificăm și îți răspundem. Dacă ai drept de retragere, îți rambursăm banii în cel mult 14 zile de la data de mai sus, prin aceeași modalitate de plată.",
    en: "This email confirms that we received the statement. We check it and reply to you. If you have the right to withdraw, we refund you within 14 days of the date above, using the same payment method.",
    nl: "Deze e-mail bevestigt dat we de verklaring hebben ontvangen. We bekijken die en antwoorden je. Heb je herroepingsrecht, dan betalen we je binnen 14 dagen na bovenstaande datum terug, via dezelfde betaalmethode.",
  },
  notYou: {
    ro: "Nu ai trimis tu această declarație? Răspunde la acest e-mail și ne oprim.",
    en: "You did not send this statement? Reply to this email and we will stop.",
    nl: "Heb jij deze verklaring niet verstuurd? Beantwoord deze e-mail, dan stoppen we.",
  },
} as const satisfies Record<string, T>;
