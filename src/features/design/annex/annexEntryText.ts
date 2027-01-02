/**
 * 5.17 — UI text of the "Vreau o anexă" entry (RO / EN / NL).
 * Annex type names, height options and notes come from annexTypes.ts and
 * moduleHeight.ts; only the entry's own words live here.
 */
import type { LocalText } from "../rules/types";
import type { HeightVariant } from "./moduleHeight";

export const ANNEX_ENTRY_TEXT = {
  cardTitle: { ro: "Vreau o anexă", en: "I want an annex", nl: "Ik wil een bijgebouw" },
  cardText: {
    ro: "Bucătărie de vară, foișor, saună, atelier sau birou de grădină, sub 20 m². Alegi tipul, înălțimea și amenajarea; nu trebuie să desenezi pe hartă.",
    en: "Summer kitchen, gazebo, sauna, workshop or garden office, under 20 m². Pick the type, height and layout; no map drawing needed.",
    nl: "Zomerkeuken, prieel, sauna, werkplaats of tuinkantoor, onder 20 m². Kies het type, de hoogte en de inrichting; tekenen op de kaart is niet nodig.",
  },
  cardCta: { ro: "Începe o anexă", en: "Start an annex", nl: "Start een bijgebouw" },
  badge: { ro: "Nou · < 20 m²", en: "New · < 20 m²", nl: "Nieuw · < 20 m²" },
  back: { ro: "Înapoi", en: "Back", nl: "Terug" },
  next: { ro: "Continuă", en: "Continue", nl: "Verder" },
  stepOf: { ro: "Pasul {n} din 3", en: "Step {n} of 3", nl: "Stap {n} van 3" },
  typeTitle: { ro: "Ce fel de anexă vrei?", en: "What kind of annex do you want?", nl: "Wat voor bijgebouw wil je?" },
  typeSubtitle: {
    ro: "Unul sau două module de 3 × 3 m (9 sau 17,25 m² construiți), sub pragul de 20 m² al anexelor.",
    en: "One or two 3 × 3 m modules (9 or 17.25 m² built area), below the 20 m² annex threshold.",
    nl: "Eén of twee modules van 3 × 3 m (9 of 17,25 m² bebouwd), onder de grens van 20 m² voor bijgebouwen.",
  },
  heightTitle: { ro: "Cât de înalt vrei să fie înăuntru?", en: "How high should it be inside?", nl: "Hoe hoog moet het binnen zijn?" },
  heightSubtitle: {
    ro: "De înălțime depind și actele de care ai nevoie, și prețul dosarului.",
    en: "The height also decides which papers you need and the price of the file.",
    nl: "De hoogte bepaalt ook welke papieren je nodig hebt en de prijs van het dossier.",
  },
  heightPick: { ro: "Alege o înălțime ca să continui.", en: "Pick a height to continue.", nl: "Kies een hoogte om verder te gaan." },
  heightPriceNote: {
    ro: "Prețurile sunt pentru dosarul cu acte, nu pentru construcție. Sunt cele probabile pentru un teren la sat, lângă o casă, în afara zonelor protejate și a satelor din zone metropolitane. Dosarele nu sunt încă în vânzare. Decizia finală aparține primăriei.",
    en: "The prices are for the paper file, not for the building. They are the likely ones for a plot in a village, next to a house, outside protected zones and villages in metropolitan areas. The files are not on sale yet. The town hall makes the final decision.",
    nl: "De prijzen zijn voor het dossier, niet voor het gebouw. Ze gelden waarschijnlijk voor een perceel in een dorp, naast een huis, buiten beschermde zones en dorpen in grootstedelijke gebieden. De dossiers zijn nog niet te koop. De gemeente beslist uiteindelijk.",
  },
  heightRules: { ro: "Detalii despre înălțimi și reguli", en: "Details about heights and rules", nl: "Meer over hoogtes en regels" },
  shed: { ro: "Magazie", en: "Shed", nl: "Schuur" },
  workshop: { ro: "Atelier", en: "Workshop", nl: "Werkplaats" },
  lowNotAllowed: {
    ro: "Modulul jos nu se potrivește acestui tip (înălțime prea mică înăuntru).",
    en: "The low module does not suit this type (too little height inside).",
    nl: "De lage module past niet bij dit type (te weinig hoogte binnen).",
  },
  presetCount: { ro: "{n} amenajări mobilate", en: "{n} furnished layouts", nl: "{n} ingerichte indelingen" },
  presetTitle: { ro: "Alege amenajarea", en: "Choose the layout", nl: "Kies de inrichting" },
  presetSubtitle: {
    ro: "Mobilier la dimensiuni reale. O poți schimba oricând la pasul Configurează.",
    en: "Furniture at real sizes. You can change it any time in the Configure step.",
    nl: "Meubels op ware grootte. Je kunt het altijd wijzigen in de stap Configureren.",
  },
  modelTitle: { ro: "Așa începe proiectul", en: "This is how the project starts", nl: "Zo begint het project" },
  modelSubtitle: {
    ro: "Poți schimba apoi mobilierul, pereții și finisajele.",
    en: "You can change the furniture, the walls and the finishes afterwards.",
    nl: "De meubels, wanden en afwerking kun je daarna aanpassen.",
  },
  modelSize: { ro: "Module de 3 × 3 m: {n}", en: "3 × 3 m modules: {n}", nl: "Modules van 3 × 3 m: {n}" },
  replaceWarn: {
    ro: "Proiectul are deja {n} module. Anexa le înlocuiește (terenul desenat rămâne).",
    en: "This project already has {n} modules. The annex replaces them (a drawn plot stays).",
    nl: "Dit project heeft al {n} modules. Het bijgebouw vervangt ze (een getekend perceel blijft).",
  },
  start: { ro: "Creează anexa", en: "Create the annex", nl: "Maak het bijgebouw" },
  afterNote: {
    ro: "Urmează: planul, traseul de autorizare (pasul Tehnic), randarea și prezentarea. Terenul îl poți adăuga oricând la pasul Teren.",
    en: "Next: the plan, the permit route (Technical step), the render and the presentation. You can add your plot any time in the Land step.",
    nl: "Daarna: het plan, de vergunningsroute (stap Technisch), de render en de presentatie. Je perceel kun je altijd toevoegen in de stap Terrein.",
  },
  newProjectText: {
    ro: "Dă-i un nume. Apoi alegi tipul, înălțimea și amenajarea.",
    en: "Give it a name. Then you pick the type, height and layout.",
    nl: "Geef het een naam. Daarna kies je het type, de hoogte en de inrichting.",
  },
  newProjectPlaceholder: { ro: "Anexa mea", en: "My annex", nl: "Mijn bijgebouw" },
  newProjectOption: {
    ro: "Vreau o anexă (< 20 m², fără desen pe hartă)",
    en: "I want an annex (< 20 m², no map drawing)",
    nl: "Ik wil een bijgebouw (< 20 m², zonder kaarttekening)",
  },
} satisfies Record<string, LocalText>;

/** What each height feels like, in plain words. Numbers come from moduleHeight.ts (heightTitle). */
export const HEIGHT_PLAIN: Record<HeightVariant, LocalText> = {
  low: {
    ro: "Bun pentru depozitare sau pentru stat jos. Ușa e joasă: cei înalți se apleacă.",
    en: "Good for storage or for sitting. The door is low: tall people have to bend.",
    nl: "Goed voor opslag of om te zitten. De deur is laag: lange mensen moeten bukken.",
  },
  sunk: {
    ro: "Stai în picioare fără să te apleci. Modulul stă puțin în pământ, pe pietriș: se sapă, iar terenul trebuie verificat înainte.",
    en: "You can stand without bending. The module sits slightly in the ground, on gravel: some digging, and the plot must be checked first.",
    nl: "Je kunt rechtop staan. De module staat iets in de grond, op grind: er wordt gegraven en het terrein moet eerst worden gecontroleerd.",
  },
  medium: {
    ro: "Aproape ca într-o cameră obișnuită. Potrivit și dacă stai mult înăuntru.",
    en: "Almost like an ordinary room. Suitable for spending a lot of time inside.",
    nl: "Bijna als een gewone kamer. Ook geschikt als je er lang bent.",
  },
  standard: {
    ro: "Cel mai mult spațiu deasupra capului, ca într-o casă cu tavanul înalt.",
    en: "The most headroom, like a house with a high ceiling.",
    nl: "De meeste ruimte boven je hoofd, zoals in een huis met een hoog plafond.",
  },
};

export const fill = (s: string, n: number | string) => s.replace("{n}", String(n));
