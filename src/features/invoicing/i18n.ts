/** 4.10 — billing form labels, RO + EN + NL. Client-safe. */
import type { BillingField } from "./buyer";

type T = { ro: string; en: string; nl: string };

export const BILLING_UI = {
  title: { ro: "Date pentru factură", en: "Invoice details", nl: "Factuurgegevens" },
  intro: {
    ro: "Factura se emite automat după plată și se trimite în e-Factura (SPV). Adresa de facturare nu este adresa terenului.",
    en: "The invoice is issued automatically after payment and sent to e-Factura (SPV). The billing address is not the site address.",
    nl: "De factuur wordt na betaling automatisch opgemaakt en naar e-Factura (SPV) gestuurd. Het factuuradres is niet het adres van het perceel.",
  },
  person: { ro: "Persoană fizică", en: "Private person", nl: "Particulier" },
  company: { ro: "Firmă", en: "Company", nl: "Bedrijf" },
  name: { ro: "Nume și prenume", en: "Full name", nl: "Volledige naam" },
  companyName: { ro: "Denumirea firmei", en: "Company name", nl: "Bedrijfsnaam" },
  cui: { ro: "CUI / CIF", en: "Tax ID (CUI / VAT no.)", nl: "Btw- / fiscaal nummer (CUI)" },
  regCom: { ro: "Nr. Registrul Comerțului (opțional)", en: "Trade register no. (optional)", nl: "Handelsregisternummer (optioneel)" },
  country: { ro: "Țara", en: "Country", nl: "Land" },
  romania: { ro: "România", en: "Romania", nl: "Roemenië" },
  otherCountry: { ro: "Altă țară", en: "Other country", nl: "Ander land" },
  countryCode: { ro: "Codul țării (ex. NL, DE)", en: "Country code (e.g. NL, DE)", nl: "Landcode (bijv. NL, DE)" },
  county: { ro: "Județul", en: "County", nl: "District (județ)" },
  region: { ro: "Regiunea / provincia", en: "Region / province", nl: "Regio / provincie" },
  choose: { ro: "Alege…", en: "Choose…", nl: "Kies…" },
  sector: { ro: "Sectorul", en: "Sector", nl: "Sector" },
  city: { ro: "Localitatea", en: "City / town", nl: "Plaats" },
  street: { ro: "Strada, numărul (bloc, apartament)", en: "Street and number (building, flat)", nl: "Straat en huisnummer (gebouw, appartement)" },
  waive: {
    ro: "Vreau să primesc documentația imediat după plată și înțeleg că pierd dreptul de retragere de 14 zile odată ce descărcarea începe.",
    en: "I want the documentation right after payment and understand that I lose the 14-day withdrawal right once the download starts.",
    nl: "Ik wil de documentatie direct na betaling en begrijp dat ik mijn herroepingsrecht van 14 dagen verlies zodra de download begint.",
  },
  noCnp: {
    ro: "Nu cerem CNP: pe factură apare codul generic (13 zerouri) acceptat de e-Factura.",
    en: "We do not ask for a personal ID number: the invoice shows the generic code accepted by e-Factura.",
    nl: "We vragen geen persoonlijk identificatienummer: op de factuur staat de algemene code die e-Factura aanvaardt.",
  },
  fix: { ro: "Completează datele pentru factură:", en: "Please complete the invoice details:", nl: "Vul de factuurgegevens aan:" },
} satisfies Record<string, T>;

/** Field names shown in the "please complete" list. */
export const FIELD_UI: Record<BillingField, T> = {
  buyerType: { ro: "tipul cumpărătorului", en: "buyer type", nl: "type koper" },
  name: { ro: "numele", en: "name", nl: "naam" },
  country: { ro: "țara", en: "country", nl: "land" },
  county: { ro: "județul", en: "county", nl: "district" },
  city: { ro: "localitatea", en: "city", nl: "plaats" },
  sector: { ro: "sectorul", en: "sector", nl: "sector" },
  street: { ro: "strada și numărul", en: "street and number", nl: "straat en nummer" },
  cui: { ro: "CUI valid", en: "valid tax ID", nl: "geldig fiscaal nummer" },
  regCom: { ro: "nr. Registrul Comerțului", en: "trade register no.", nl: "handelsregisternummer" },
  waiveWithdrawal: { ro: "bifa pentru livrarea imediată", en: "the immediate-delivery tick", nl: "het vinkje voor directe levering" },
};
