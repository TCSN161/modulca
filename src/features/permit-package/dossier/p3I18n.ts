/** 5.31b — labels of the P3 (notification) part of the client dossier, RO + EN + NL. */
import type { LocalText } from "../types";

export const P3_UI = {
  title: { ro: "Date pentru notificare — date personale", en: "Notification data — personal data", nl: "Gegevens voor de melding — persoonsgegevens" },
  intro: {
    ro: "Formularul de notificare F-NOT_01 cere datele de identificare ale beneficiarului. Toate câmpurile sunt opționale: ce lăsați gol se tipărește cu puncte și îl completați de mână pe formular.",
    en: "The notification form F-NOT_01 asks for the beneficiary's identification data. Every field is optional: what you leave empty is printed as a dotted line and you fill it in by hand on the form.",
    nl: "Het meldingsformulier F-NOT_01 vraagt de identificatiegegevens van de begunstigde. Alle velden zijn optioneel: wat u leeg laat, wordt als stippellijn afgedrukt en vult u met de hand in.",
  },
  personalBadge: { ro: "Date personale", en: "Personal data", nl: "Persoonsgegevens" },
  retention: {
    ro: "Folosim aceste date numai pentru documentele de notificare ale acestui proiect (F-NOT_01, F-NOT_07). Se păstrează cu proiectul, vizibile doar pentru dumneavoastră, cât timp contul este activ; se șterg când goliți câmpurile (butonul de mai jos), când ștergeți proiectul sau în cel mult 30 de zile de la ștergerea contului. Nu le transmitem nimănui.",
    en: "We use this data only for this project's notification documents (F-NOT_01, F-NOT_07). It is kept with the project, visible only to you, while your account is active; it is deleted when you clear the fields (button below), delete the project, or within 30 days of deleting your account. We do not share it with anyone.",
    nl: "We gebruiken deze gegevens alleen voor de meldingsdocumenten van dit project (F-NOT_01, F-NOT_07). Ze worden bij het project bewaard, alleen voor u zichtbaar, zolang uw account actief is; ze worden verwijderd wanneer u de velden leegmaakt (knop hieronder), het project verwijdert, of binnen 30 dagen na het verwijderen van uw account. We delen ze met niemand.",
  },
  cnp: { ro: "CNP", en: "Personal numeric code (CNP)", nl: "Persoonlijk identificatienummer (CNP)" },
  cnpInvalid: { ro: "CNP-ul nu pare valid (13 cifre, cifra de control).", en: "The CNP does not look valid (13 digits, check digit).", nl: "Het CNP lijkt niet geldig (13 cijfers, controlecijfer)." },
  idType: { ro: "Act de identitate", en: "ID document", nl: "Identiteitsbewijs" },
  ci: { ro: "Carte de identitate", en: "Identity card", nl: "Identiteitskaart" },
  passport: { ro: "Pașaport", en: "Passport", nl: "Paspoort" },
  idSeries: { ro: "Seria", en: "Series", nl: "Serie" },
  idNumber: { ro: "Numărul", en: "Number", nl: "Nummer" },
  idIssuedBy: { ro: "Eliberat de", en: "Issued by", nl: "Afgegeven door" },
  idIssuedOn: { ro: "La data", en: "Issue date", nl: "Datum van afgifte" },
  domicile: {
    ro: "Domiciliul (ca în actul de identitate)",
    en: "Domicile (as on the ID document)",
    nl: "Woonplaats (zoals op het identiteitsbewijs)",
  },
  phone: { ro: "Telefon", en: "Phone", nl: "Telefoon" },
  email: { ro: "E-mail pentru răspunsul primăriei", en: "E-mail for the town hall's answer", nl: "E-mail voor het antwoord van het gemeentehuis" },
  ownerRole: { ro: "Calitatea", en: "Capacity", nl: "Hoedanigheid" },
  owner: { ro: "Proprietar", en: "Owner", nl: "Eigenaar" },
  proxy: { ro: "Împuternicit al proprietarului", en: "Owner's proxy", nl: "Gevolmachtigde van de eigenaar" },
  intravilan: { ro: "Terenul este în intravilan?", en: "Is the plot inside the built-up area (intravilan)?", nl: "Ligt het perceel binnen de bebouwde kom (intravilan)?" },
  metropolitan: {
    ro: "Comuna face parte dintr-o zonă metropolitană?",
    en: "Is the commune part of a metropolitan zone?",
    nl: "Maakt de gemeente deel uit van een metropolitane zone?",
  },
  metropolitanWarn: {
    ro: "În localitățile rurale din zonele metropolitane anexa nu se poate face prin notificare: este nevoie de autorizație de construire.",
    en: "In rural localities of metropolitan zones the annex cannot go by notification: a building permit is needed.",
    nl: "In landelijke plaatsen van metropolitane zones kan het bijgebouw niet via een melding: een bouwvergunning is nodig.",
  },
  extravilanWarn: {
    ro: "În extravilan notificarea nu se aplică: este nevoie de autorizație de construire.",
    en: "Outside the built-up area the notification does not apply: a building permit is needed.",
    nl: "Buiten de bebouwde kom geldt de melding niet: een bouwvergunning is nodig.",
  },
  plotAreaM2: { ro: "Suprafața terenului din CF (m²)", en: "Plot area from the land book (m²)", nl: "Perceeloppervlakte volgens het kadaster (m²)" },
  utr: { ro: "UTR / reglementare PUG (dacă o știți)", en: "Zoning unit (UTR) if you know it", nl: "Bestemmingszone (UTR) als u die kent" },
  extract: { ro: "Extras de carte funciară (cel mult 30 de zile)", en: "Land book extract (at most 30 days old)", nl: "Uittreksel uit het kadaster (hoogstens 30 dagen oud)" },
  extractDate: { ro: "Data extrasului", en: "Extract date", nl: "Datum van het uittreksel" },
  extractUpload: {
    ro: "Încărcarea extrasului va fi disponibilă când dosarul cu notificare intră în vânzare. Până atunci îl atașați pe hârtie la notificare.",
    en: "Uploading the extract will be available when the file with a notification goes on sale. Until then you attach it on paper to the notification.",
    nl: "Het uittreksel uploaden kan zodra het dossier met melding te koop is. Tot dan voegt u het op papier bij de melding.",
  },
  clear: { ro: "Șterge datele personale", en: "Clear personal data", nl: "Persoonsgegevens wissen" },
  clearHint: {
    ro: "Golește CNP-ul, actul de identitate, domiciliul, telefonul și e-mailul; apoi salvați dosarul.",
    en: "Empties the CNP, ID document, domicile, phone and e-mail; then save the dossier.",
    nl: "Maakt CNP, identiteitsbewijs, woonplaats, telefoon en e-mail leeg; sla daarna het dossier op.",
  },
  yes: { ro: "Da", en: "Yes", nl: "Ja" },
  no: { ro: "Nu", en: "No", nl: "Nee" },
} satisfies Record<string, LocalText>;
