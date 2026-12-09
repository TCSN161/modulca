/** 5.24 — dossier form labels, RO + EN + NL (kept next to the feature, not in the shared locale JSONs). */
import type { LocalText } from "../types";
import type { DossierField } from "./types";

export const DOSSIER_FIELD_UI: Record<DossierField | "landBookNo", { label: LocalText; hint?: LocalText }> = {
  fullName: {
    label: { ro: "Nume și prenume beneficiar", en: "Beneficiary full name", nl: "Volledige naam begunstigde" },
    hint: { ro: "Apare în cartușul planșelor.", en: "Printed in the drawings' title block.", nl: "Staat in het titelblok van de tekeningen." },
  },
  siteAddress: {
    label: { ro: "Adresa terenului (stradă, număr)", en: "Site address (street, number)", nl: "Adres van het perceel (straat, nummer)" },
  },
  locality: { label: { ro: "Localitate (sat / comună)", en: "Locality (village / commune)", nl: "Plaats (dorp / gemeente)" } },
  county: { label: { ro: "Județ", en: "County", nl: "District (județ)" } },
  cadastralNo: {
    label: { ro: "Număr cadastral", en: "Cadastral number", nl: "Kadastraal nummer" },
    hint: { ro: "Din extrasul de carte funciară.", en: "From the land book extract.", nl: "Uit het uittreksel van het kadaster." },
  },
  landBookNo: {
    label: { ro: "Carte funciară nr. (opțional)", en: "Land book no. (optional)", nl: "Kadasterboek nr. (optioneel)" },
  },
  rural: {
    label: { ro: "Terenul este în mediul rural?", en: "Is the plot in a rural area?", nl: "Ligt het perceel in landelijk gebied?" },
    hint: {
      ro: "Sat sau comună. În oraș, anexa are nevoie de notificare sau autorizație.",
      en: "Village or commune. In a town the annex needs a notification or a permit.",
      nl: "Dorp of gemeente. In een stad is een melding of vergunning nodig.",
    },
  },
  outsideProtected: {
    label: {
      ro: "Terenul este în afara oricărei zone protejate (monument, sit natural)?",
      en: "Is the plot outside any protected zone (monument, nature site)?",
      nl: "Ligt het perceel buiten elk beschermd gebied (monument, natuurgebied)?",
    },
  },
  otherAnnexesM2: {
    label: {
      ro: "Suprafața altor anexe existente pe teren (m²)",
      en: "Area of other annexes already on the plot (m²)",
      nl: "Oppervlakte van andere bijgebouwen op het perceel (m²)",
    },
    hint: {
      ro: "0 dacă nu există. Totalul cu anexa nouă trebuie să fie de cel mult 20 m².",
      en: "0 if none. The total with the new annex must be at most 20 m².",
      nl: "0 als er geen zijn. Het totaal met het nieuwe bijgebouw is hoogstens 20 m².",
    },
  },
};

export const DOSSIER_UI = {
  title: { ro: "Dosarul clientului — pachet P2", en: "Client dossier — package P2", nl: "Klantdossier — pakket P2" },
  intro: {
    ro: "Cerem doar ce intră în documentele P2. Fără CNP sau act de identitate (acestea apar abia la notificare, P3).",
    en: "We ask only what goes into the P2 documents. No personal ID number or ID card (those come only with the notification, P3).",
    nl: "We vragen alleen wat in de P2-documenten komt. Geen persoonsnummer of identiteitskaart (die pas bij de melding, P3).",
  },
  yes: { ro: "Da", en: "Yes", nl: "Ja" },
  no: { ro: "Nu", en: "No", nl: "Nee" },
  save: { ro: "Salvează dosarul", en: "Save the dossier", nl: "Dossier opslaan" },
  saving: { ro: "Se salvează…", en: "Saving…", nl: "Bezig met opslaan…" },
  savedCloud: { ro: "Salvat în contul tău.", en: "Saved to your account.", nl: "Opgeslagen in je account." },
  savedLocal: { ro: "Salvat pe acest dispozitiv.", en: "Saved on this device.", nl: "Opgeslagen op dit apparaat." },
  saveFailed: { ro: "Nu s-a putut salva. Încearcă din nou.", en: "Could not save. Please try again.", nl: "Opslaan mislukt. Probeer het opnieuw." },
  missing: { ro: "Câmpuri obligatorii necompletate:", en: "Required fields still empty:", nl: "Verplichte velden nog leeg:" },
  photosLater: {
    ro: "Pozele terenului se pot adăuga într-o etapă următoare (opțional).",
    en: "Site photos can be added in a later step (optional).",
    nl: "Foto's van het perceel kunnen later worden toegevoegd (optioneel).",
  },
  privacy: {
    ro: "Datele sunt folosite doar pentru documentele acestui proiect și se pot șterge oricând din cont.",
    en: "The data is used only for this project's documents and can be deleted from your account at any time.",
    nl: "De gegevens worden alleen gebruikt voor de documenten van dit project en kunnen altijd uit je account worden verwijderd.",
  },
} satisfies Record<string, LocalText>;
