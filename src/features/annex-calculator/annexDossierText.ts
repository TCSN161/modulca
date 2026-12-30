/** Words for the annex file ("dosar"): the same route names as on the pricing page, never the internal P2 / P3 codes. */
import type { LocalText } from "@/features/design/rules/types";
import type { PricedRoute, ProjectPrice } from "./projectPrices";

type Lang = keyof LocalText;

export const DOSSIER_ROUTE: Record<PricedRoute, LocalText> = {
  none: { ro: "Fără formalități", en: "No formalities", nl: "Zonder formaliteiten" },
  notification: { ro: "Cu notificare", en: "With a notification", nl: "Met een melding" },
  ac: { ro: "Cu autorizație de construire", en: "With a building permit", nl: "Met een bouwvergunning" },
};

/** What the price holds. {price} is filled by dossierPrice. */
const PRICE: Record<PricedRoute, LocalText> = {
  none: { ro: "dosar {price}", en: "file {price}", nl: "dossier {price}" },
  notification: { ro: "dosar {price}, cu semnături estimate", en: "file {price}, estimated signatures included", nl: "dossier {price}, met geschatte handtekeningen" },
  ac: { ro: "dosar de la {price}, plus semnături", en: "file from {price}, plus signatures", nl: "dossier vanaf {price}, plus handtekeningen" },
};

export const dossierPrice = (p: ProjectPrice, lang: Lang, eur: (n: number) => string) => PRICE[p.route][lang].replace("{price}", eur(p.eur));

export const DOSSIER_TEXT = {
  title: { ro: "Dosarul cu acte pentru anexa ta", en: "The paper file for your annex", nl: "Het dossier voor je bijgebouw" },
  likely: { ro: "Traseu probabil", en: "Likely route", nl: "Waarschijnlijke route" },
  once: {
    ro: "Se plătește o dată, pentru acest proiect, fără abonament.",
    en: "Paid once, for this project, without a subscription.",
    nl: "Eén keer betalen, voor dit project, zonder abonnement.",
  },
  notOnSale: {
    ro: "Dosarul nu este încă în vânzare. Îl poți cere de pe acum, fără plată: îți răspundem și te anunțăm când pornim.",
    en: "The file is not on sale yet. You can ask for it now, without paying: we reply and tell you when we start.",
    nl: "Het dossier is nog niet te koop. Je kunt het nu al aanvragen, zonder te betalen: we antwoorden en laten weten wanneer we beginnen.",
  },
  disclaimer: {
    ro: "Prețul este pentru dosar, nu pentru construcție. Traseul e cel probabil pentru un teren la sat, lângă o casă, în afara zonelor protejate și a satelor din zone metropolitane, dacă nu ai răspuns altfel la pasul Tehnic. Decizia finală aparține primăriei.",
    en: "The price is for the file, not for the building. The route is the likely one for a plot in a village, next to a house, outside protected zones and villages in metropolitan areas, unless you answered otherwise in the Technical step. The town hall makes the final decision.",
    nl: "De prijs is voor het dossier, niet voor het gebouw. De route is de waarschijnlijke voor een perceel in een dorp, naast een huis, buiten beschermde zones en dorpen in grootstedelijke gebieden, tenzij je in de stap Technisch iets anders hebt geantwoord. De gemeente beslist uiteindelijk.",
  },
  request: { ro: "Cere dosarul", en: "Ask for the file", nl: "Dossier aanvragen" },
  contents: { ro: "Vezi ce conține", en: "See what it contains", nl: "Bekijk de inhoud" },
  /** Locks in an annex project */
  lockText: {
    ro: "Nu ai nevoie de ea ca să obții actele anexei. Pentru acte există dosarul, plătit o dată, fără abonament.",
    en: "You do not need it to get the papers for your annex. For the papers there is the file, paid once, without a subscription.",
    nl: "Je hebt dit niet nodig voor de papieren van je bijgebouw. Daarvoor is er het dossier: één keer betalen, zonder abonnement.",
  },
  lockCta: { ro: "Vezi dosarul anexei", en: "See the annex file", nl: "Bekijk het dossier" },
  stylesNote: {
    ro: "Stilurile cu lacăt sunt în planul Premium. Nu ai nevoie de ele ca să obții actele anexei: pentru acte există dosarul, plătit o dată, fără abonament.",
    en: "The locked styles are in the Premium plan. You do not need them to get the papers for your annex: for the papers there is the file, paid once, without a subscription.",
    nl: "De vergrendelde stijlen horen bij het Premium-plan. Je hebt ze niet nodig voor de papieren van je bijgebouw: daarvoor is er het dossier, één keer betalen, zonder abonnement.",
  },
  styleLocked: { ro: "În planul Premium", en: "In the Premium plan", nl: "In het Premium-plan" },
} satisfies Record<string, LocalText>;
