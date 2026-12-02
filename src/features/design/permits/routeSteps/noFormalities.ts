/** PT-2 — routes without formalities: F1 (art. 299 (2) c)) and F2 (art. 299 (2) b) 4). Draft. */

import { t, type RouteStep } from "./types";

const buildDuties: RouteStep = {
  id: "build",
  required: true,
  title: t("Execuție", "Works", "Uitvoering"),
  text: t(
    "Fără autorizație și fără notificare, dar regulile de urbanism, calitate, mediu și patrimoniu rămân obligatorii. Beneficiarul răspunde solidar cu proiectanții și executanții.",
    "No permit and no notification, but urbanism, building-quality, environment and heritage rules still apply. The owner is jointly liable with the designers and builders.",
    "Geen vergunning en geen melding, maar de regels voor stedenbouw, bouwkwaliteit, milieu en erfgoed blijven gelden. De opdrachtgever is hoofdelijk aansprakelijk samen met ontwerpers en uitvoerders.",
  ),
  documents: [t("Proiectul de execuție", "Execution project", "Uitvoeringsontwerp")],
  who: t(
    "Constructor sau regie proprie (anexă gospodărească parter, garaj, terasă).",
    "A contractor, or self-build (ground-floor household annex, garage, terrace).",
    "Een aannemer, of zelfbouw (bijgebouw op de begane grond, garage, terras).",
  ),
  articles: ["art. 299 alin. (3)–(4)", "art. 279 alin. (1)"],
};

const reception: RouteStep = {
  id: "receptie",
  required: true,
  title: t("Recepția la terminarea lucrărilor", "Completion handover", "Oplevering"),
  text: t(
    "Recepția este obligatorie și se face potrivit contractului dintre beneficiar și constructor. Se înscrie, împreună cu proiectul de execuție, în cartea tehnică și în Registrul Național al Construcțiilor.",
    "A completion handover is mandatory, following the contract between owner and builder. It is entered, with the execution project, in the building's technical file and the National Construction Register.",
    "Een oplevering is verplicht, volgens het contract tussen opdrachtgever en aannemer. Ze wordt samen met het uitvoeringsontwerp opgenomen in het technisch dossier van het gebouw en in het Nationaal Bouwregister.",
  ),
  documents: [
    t("Proces-verbal de recepție", "Handover report", "Proces-verbaal van oplevering"),
    t("Cartea tehnică a construcției", "Technical file of the building", "Technisch dossier van het gebouw"),
  ],
  who: t("Beneficiarul și constructorul.", "The owner and the builder.", "De opdrachtgever en de aannemer."),
  articles: ["art. 299 alin. (5)"],
};

const project: RouteStep = {
  id: "project",
  required: true,
  title: t("Proiect de execuție", "Execution project", "Uitvoeringsontwerp"),
  text: t(
    "Codul presupune un proiect de execuție, care intră în cartea tehnică. Nu spune clar cine îl poate semna: întrebați un arhitect sau primăria înainte de lucrări.",
    "The code assumes an execution project, which goes into the technical file. It does not clearly say who may sign it: ask an architect or the town hall before the works.",
    "De wet gaat uit van een uitvoeringsontwerp, dat in het technisch dossier komt. Wie het mag ondertekenen staat er niet duidelijk in: vraag het vóór de werken aan een architect of aan het gemeentehuis.",
  ),
  documents: [t("Planuri și detalii de execuție", "Construction drawings and details", "Bouwtekeningen en details")],
  who: t("Proiectant (de confirmat cine are drept de semnătură).", "A designer (who may sign is to be confirmed).", "Een ontwerper (wie mag ondertekenen moet nog worden bevestigd)."),
  articles: ["art. 299 alin. (4)–(5)"],
};

export const F1_STEPS: RouteStep[] = [
  {
    id: "check",
    required: true,
    title: t("Verificați condițiile", "Check the conditions", "Controleer de voorwaarden"),
    text: t(
      "Toate odată: mediu rural; anexă exterioară unei locuințe unifamiliale; cel mult 20 mp cumulat; înălțime 2,5 m; fără fundație, provizorie, demontabilă; structură de lemn sau metal; respectă PUG, regulamentul local și Codul civil. Prudent: adunați și anexele deja existente.",
      "All at once: rural area; an annex outside a single-family house; at most 20 m² in total; height 2.5 m; no foundation, temporary, demountable; wood or metal structure; local plan, local rules and Civil Code respected. To be safe, count existing annexes too.",
      "Allemaal tegelijk: landelijk gebied; een bijgebouw buiten een eengezinswoning; samen hoogstens 20 m²; hoogte 2,5 m; zonder fundering, tijdelijk, demontabel; houten of metalen constructie; gemeentelijk plan, lokale regels en Burgerlijk Wetboek nageleefd. Tel voor de zekerheid ook bestaande bijgebouwen mee.",
    ),
    documents: [t("Planul urbanistic general și regulamentul local", "General urban plan and local rules", "Algemeen stedenbouwkundig plan en lokale regels")],
    who: t("Beneficiarul; primăria poate confirma.", "The owner; the town hall can confirm.", "De opdrachtgever; het gemeentehuis kan bevestigen."),
    articles: ["art. 299 alin. (2) lit. c)", "art. 299 alin. (3)", "art. 257"],
  },
  project,
  buildDuties,
  reception,
  {
    id: "declaration",
    required: true,
    title: t("Declarare la primărie și impozit", "Declare it for tax", "Aangifte voor de belasting"),
    text: t(
      "Anexa se declară pe propria răspundere și se impozitează potrivit Codului fiscal. Codul o numește construcție temporară; scoaterea din evidențe se face tot prin declarație.",
      "The annex is declared on your own responsibility and taxed under the Fiscal Code. The code calls it a temporary construction; it is removed from the records by the same kind of declaration.",
      "Het bijgebouw wordt op eigen verantwoordelijkheid aangegeven en belast volgens het Fiscaal Wetboek. De wet noemt het een tijdelijk bouwwerk; uitschrijving gebeurt met eenzelfde verklaring.",
    ),
    documents: [t("Declarație pe propria răspundere", "Own-responsibility declaration", "Verklaring op eigen verantwoordelijkheid")],
    who: t("Proprietarul.", "The owner.", "De eigenaar."),
    fee: t(
      "Impozit local potrivit Legii nr. 227/2015 (Codul fiscal).",
      "Local tax under Law 227/2015 (Fiscal Code).",
      "Lokale belasting volgens wet 227/2015 (Fiscaal Wetboek).",
    ),
    articles: ["art. 299 alin. (12)"],
  },
];

export const F2_STEPS: RouteStep[] = [
  {
    id: "check",
    required: true,
    title: t("Verificați condițiile", "Check the conditions", "Controleer de voorwaarden"),
    text: t(
      "Terasă exterioară demontabilă sau pergolă, în interiorul proprietății, în afara zonelor construite protejate. Textul nu pune limită de suprafață aici. O terasă acoperită sau un foișor cu acoperiș fix poate intra în alt regim: întrebați primăria.",
      "A demountable outdoor terrace or a pergola, inside your property, outside protected built zones. The text sets no area limit here. A covered terrace or a gazebo with a fixed roof may fall under another route: ask the town hall.",
      "Een demontabel buitenterras of een pergola, op eigen terrein, buiten beschermde bebouwde zones. De tekst stelt hier geen oppervlaktegrens. Een overdekt terras of een paviljoen met vast dak kan onder een andere procedure vallen: vraag het aan het gemeentehuis.",
    ),
    documents: [t("Regulamentul local de urbanism", "Local urbanism rules", "Lokale stedenbouwkundige regels")],
    who: t("Beneficiarul; primăria poate confirma.", "The owner; the town hall can confirm.", "De opdrachtgever; het gemeentehuis kan bevestigen."),
    articles: ["art. 299 alin. (2) lit. b) pct. 4", "art. 299 alin. (3)", "art. 257"],
  },
  project,
  buildDuties,
  reception,
];
