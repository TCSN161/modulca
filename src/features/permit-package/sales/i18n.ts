/** 5.24 — package sales UI labels, RO + EN + NL. Client-safe (no prices here: they come from the server quote). */
import type { LocalText } from "../types";

export const SALES_UI = {
  pageTitle: { ro: "Pachetul P2 — anexă fără formalități", en: "Package P2 — annex with no formalities", nl: "Pakket P2 — bijgebouw zonder formaliteiten" },
  pageIntro: {
    ro: "Documentația pentru o anexă sub 20 m² în mediul rural (art. 299 CATUC): memoriu, fișa de conformitate, planșe cu cartuș, listă de materiale, instrucțiuni, PV de recepție, cartea tehnică.",
    en: "The documentation for an annex under 20 m² in a rural area (art. 299 CATUC): technical report, compliance sheet, drawings with title block, materials list, instructions, handover record, building logbook.",
    nl: "De documentatie voor een bijgebouw onder 20 m² in landelijk gebied (art. 299 CATUC): technische nota, conformiteitsblad, tekeningen met titelblok, materiaallijst, instructies, opleveringsverslag, bouwdossier.",
  },
  notAvailable: {
    ro: "Vânzarea pachetelor nu este încă deschisă.",
    en: "Package sales are not open yet.",
    nl: "De verkoop van pakketten is nog niet geopend.",
  },
  loading: { ro: "Se încarcă…", en: "Loading…", nl: "Bezig met laden…" },
  price: { ro: "Preț", en: "Price", nl: "Prijs" },
  group: { ro: "Grupa anexei", en: "Annex group", nl: "Groep bijgebouw" },
  launch: { ro: "Preț de lansare", en: "Launch price", nl: "Introductieprijs" },
  launchLeft: { ro: "locuri rămase la prețul de lansare", en: "places left at the launch price", nl: "plaatsen over tegen de introductieprijs" },
  premium: { ro: "−30% abonat Premium", en: "−30% Premium subscriber", nl: "−30% Premium-abonnee" },
  insteadOf: { ro: "în loc de", en: "instead of", nl: "in plaats van" },
  preview: { ro: "Previzualizare PDF (neplătit)", en: "Preview PDF (unpaid)", nl: "Voorbeeld-PDF (onbetaald)" },
  pay: { ro: "Plătește și descarcă", en: "Pay and download", nl: "Betalen en downloaden" },
  redirecting: { ro: "Se deschide plata…", en: "Opening the payment…", nl: "Betaling wordt geopend…" },
  download: { ro: "Descarcă pachetul P2 (PDF)", en: "Download the P2 package (PDF)", nl: "P2-pakket downloaden (PDF)" },
  generating: { ro: "Se generează…", en: "Generating…", nl: "Bezig met genereren…" },
  paid: { ro: "Plătit — mulțumim! Pachetul se poate descărca oricând de aici.", en: "Paid — thank you! You can download the package here at any time.", nl: "Betaald — bedankt! Je kunt het pakket hier altijd downloaden." },
  checking: { ro: "Verificăm plata…", en: "Checking the payment…", nl: "Betaling wordt gecontroleerd…" },
  notConfirmed: {
    ro: "Plata nu este confirmată încă. Reîncarcă pagina peste un minut.",
    en: "The payment is not confirmed yet. Reload the page in a minute.",
    nl: "De betaling is nog niet bevestigd. Laad de pagina over een minuut opnieuw.",
  },
  cancelled: { ro: "Plata a fost anulată. Nu s-a încasat nimic.", en: "The payment was cancelled. Nothing was charged.", nl: "De betaling is geannuleerd. Er is niets afgeschreven." },
  blockedTitle: { ro: "Proiectul nu se încadrează (încă) la P2", en: "The project does not fit P2 (yet)", nl: "Het project past (nog) niet bij P2" },
  error: { ro: "Ceva n-a mers. Încearcă din nou.", en: "Something went wrong. Please try again.", nl: "Er ging iets mis. Probeer het opnieuw." },
  signIn: { ro: "Autentifică-te pentru a cumpăra pachetul.", en: "Sign in to buy the package.", nl: "Log in om het pakket te kopen." },
  saveProject: {
    ro: "Salvează mai întâi proiectul în cont (pasul Finalizare), apoi revino.",
    en: "Save the project to your account first (Finalize step), then come back.",
    nl: "Sla het project eerst op in je account (stap Afronden) en kom dan terug.",
  },
  ordersNotReady: {
    ro: "Plata nu este încă activă pe server (baza de date în pregătire).",
    en: "Payment is not active on the server yet (database being prepared).",
    nl: "Betalen is nog niet actief op de server (database in voorbereiding).",
  },
  testMode: {
    ro: "Mod de test Stripe: nu se încasează bani reali.",
    en: "Stripe test mode: no real money is charged.",
    nl: "Stripe-testmodus: er wordt geen echt geld afgeschreven.",
  },
  draftNote: {
    ro: "Ciornă generată automat — de verificat de arhitect. Documentele sunt în limba română (se depun la autorități românești).",
    en: "Automatically generated draft — to be checked by an architect. The documents are in Romanian (for Romanian authorities).",
    nl: "Automatisch gegenereerd concept — door een architect na te kijken. De documenten zijn in het Roemeens (voor Roemeense overheden).",
  },
  entryTitle: { ro: "Documentația P2 pentru anexă", en: "P2 documentation for the annex", nl: "P2-documentatie voor het bijgebouw" },
  entryText: {
    ro: "Dosarul clientului, previzualizare gratuită, plată și descărcare.",
    en: "Client dossier, free preview, payment and download.",
    nl: "Klantdossier, gratis voorbeeld, betaling en download.",
  },
  entryCta: { ro: "Deschide pachetul P2", en: "Open the P2 package", nl: "P2-pakket openen" },
  back: { ro: "Înapoi la Finalizare", en: "Back to Finalize", nl: "Terug naar Afronden" },
} satisfies Record<string, LocalText>;
