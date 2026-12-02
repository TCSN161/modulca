/** PT-2 — notification routes N1, N2 and house (NH): art. 294–298, forms of Order MDLPA 975/2026. Draft. */

import { t, type RouteStep, type StepText } from "./types";

function check(text: StepText, articles: string[]): RouteStep {
  return {
    id: "check",
    required: true,
    title: t("Verificați condițiile", "Check the conditions", "Controleer de voorwaarden"),
    text,
    documents: [
      t("Documentația de urbanism aplicabilă terenului", "Urbanism documents that apply to the plot", "Stedenbouwkundige documenten die voor het perceel gelden"),
    ],
    who: t(
      "Beneficiarul și proiectantul. Certificatul de urbanism nu este cerut de procedura de notificare, dar primăria poate cere clarificări.",
      "The owner and the designer. The notification procedure does not ask for an urbanism certificate, but the town hall may ask for clarifications.",
      "De opdrachtgever en de ontwerper. Voor de melding is geen stedenbouwkundig attest vereist, maar het gemeentehuis kan om verduidelijking vragen.",
    ),
    articles,
  };
}

const project: RouteStep = {
  id: "dtac",
  required: true,
  title: t("Proiect tehnic cu conținut simplificat", "Simplified technical project", "Vereenvoudigd technisch ontwerp"),
  text: t(
    "Fără acest proiect nu se poate depune și nu se poate executa. Nu se cere verificare tehnică; proiectanții răspund pentru corectitudinea lui.",
    "Without this project you can neither file nor build. No technical checking is required; the designers answer for it.",
    "Zonder dit ontwerp kunt u niet indienen en niet bouwen. Een technische toetsing is niet vereist; de ontwerpers zijn er verantwoordelijk voor.",
  ),
  documents: [t("Proiect semnat de echipa de proiectare", "Project signed by the design team", "Ontwerp ondertekend door het ontwerpteam")],
  who: t(
    "Arhitect cu drept de semnătură (obligatoriu), ingineri de structură, instalații și alte specialități după caz.",
    "A licensed architect (mandatory), structural and services engineers, others as needed.",
    "Een bevoegde architect (verplicht), constructeurs, installatie-ingenieurs en andere specialisten indien nodig.",
  ),
  articles: ["art. 295 alin. (4)", "art. 297 alin. (5)", "art. 298 alin. (2)", "art. 264 alin. (8)"],
};

const submit: RouteStep = {
  id: "avize",
  required: true,
  title: t("Depunerea notificării", "File the notification", "De melding indienen"),
  text: t(
    "Se depune înainte de începerea lucrărilor, pe hârtie sau digital, la primăria competentă. Formular F-NOT_01. Primăria poate cere documente suplimentare când legea le prevede.",
    "File it before any works, on paper or digitally, with the competent town hall. Form F-NOT_01. The town hall may ask for more documents where the law requires them.",
    "Dien vóór de start van de werken in, op papier of digitaal, bij het bevoegde gemeentehuis. Formulier F-NOT_01. Het gemeentehuis kan extra documenten vragen als de wet die voorschrijft.",
  ),
  documents: [
    t("Formularul F-NOT_01 (Ordin MDLPA 975/2026)", "Form F-NOT_01 (MDLPA Order 975/2026)", "Formulier F-NOT_01 (MDLPA-besluit 975/2026)"),
    t("Dovada titlului asupra imobilului", "Proof of title to the property", "Bewijs van recht op het onroerend goed"),
    t("Proiectul tehnic simplificat", "Simplified technical project", "Vereenvoudigd technisch ontwerp"),
    t("Dovada plății taxei", "Proof of fee payment", "Betalingsbewijs van de leges"),
    t("Aviz pentru patrimoniu, dacă este cazul", "Heritage consent, where applicable", "Erfgoedadvies, indien van toepassing"),
  ],
  who: t(
    "Titularul unui drept real principal (sau al unui drept de creanță, după caz) ori împuternicitul său.",
    "The holder of a main real right (or of a claim right, as the case may be) or their proxy.",
    "De houder van een zakelijk hoofdrecht (of in voorkomend geval een vorderingsrecht) of diens gemachtigde.",
  ),
  fee: t(
    "Jumătate din taxa pentru autorizația corespunzătoare lucrării (Legea nr. 227/2015), plătită la depunere.",
    "Half of the fee of the matching permit (Law 227/2015), paid when filing.",
    "De helft van de leges voor de overeenkomstige vergunning (wet 227/2015), te betalen bij indiening.",
  ),
  articles: ["art. 295 alin. (1)–(7)", "art. 313 alin. (4)"],
};

const decision: RouteStep = {
  id: "ac",
  required: true,
  title: t("Răspunsul primăriei", "Town hall decision", "Beslissing van het gemeentehuis"),
  text: t(
    "Posibile: aprobare tacită; cerere de clarificări sau documente; documentații pentru avize; trimitere la autorizație de construire; respingere motivată.",
    "Possible outcomes: tacit approval; request for clarifications or documents; documents for approvals; redirect to a building permit; reasoned rejection.",
    "Mogelijk: stilzwijgende goedkeuring; vraag om verduidelijking of documenten; documenten voor adviezen; doorverwijzing naar een bouwvergunning; gemotiveerde afwijzing.",
  ),
  documents: [t("Confirmarea de înregistrare (F-NOT_02) și, după caz, F-NOT_03–06", "Registration confirmation (F-NOT_02) and, if issued, F-NOT_03–06", "Ontvangstbevestiging (F-NOT_02) en eventueel F-NOT_03–06")],
  who: t("Primăria.", "The town hall.", "Het gemeentehuis."),
  deadline: t(
    "15 zile lucrătoare de la primire (aprobare tacită) sau de la înregistrare / clarificări.",
    "15 working days from receipt (tacit approval) or from registration / clarifications.",
    "15 werkdagen vanaf ontvangst (stilzwijgende goedkeuring) of vanaf registratie / verduidelijking.",
  ),
  articles: ["art. 296 alin. (1)–(4)"],
};

const start: RouteStep = {
  id: "osb",
  required: true,
  title: t("Începerea lucrărilor", "Start of works", "Start van de werken"),
  text: t(
    "Începeți abia după termenul de mai jos; puneți panoul de identificare la loc vizibil. Lucrările se pot face de antreprenor sau în regie proprie. Formularul F-NOT_02 menționează alt mod de calcul: folosiți data mai târzie și întrebați primăria.",
    "Start only after the term below and put up the site panel where it can be seen. A contractor or self-build may do the works. Form F-NOT_02 words the start date differently: use the later date and ask the town hall.",
    "Begin pas na de onderstaande termijn en plaats het bouwbord zichtbaar. Een aannemer of zelfbouw mag de werken uitvoeren. Formulier F-NOT_02 omschrijft de startdatum anders: neem de latere datum en vraag het gemeentehuis.",
  ),
  documents: [t("Panou de identificare a investiției", "Site identification panel", "Bouwbord")],
  who: t("Beneficiarul.", "The owner.", "De opdrachtgever."),
  deadline: t(
    "La 15 zile calendaristice după împlinirea termenului de aprobare tacită (sau după îndeplinirea condițiilor cerute). Lucrările au la dispoziție 3 ani.",
    "15 calendar days after the tacit-approval term ends (or after the requested conditions are met). The works have 3 years.",
    "15 kalenderdagen na afloop van de termijn voor stilzwijgende goedkeuring (of nadat aan de gevraagde voorwaarden is voldaan). Voor de werken geldt 3 jaar.",
  ),
  fee: t(
    "Cotă pentru controlul statului: jumătate din cota aplicată la autorizații. Momentul plății se confirmă cu I.S.C., fiindcă notificarea nu are înștiințare separată de începere.",
    "State-control share: half of the share applied to permits. Confirm the payment moment with the construction inspectorate (ISC), as notification has no separate start notice.",
    "Bijdrage voor staatstoezicht: de helft van die bij vergunningen. Vraag de bouwinspectie (ISC) wanneer u moet betalen, want de melding kent geen aparte startkennisgeving.",
  ),
  articles: ["art. 296 alin. (5)–(6)", "art. 298 alin. (1), (4), (5)", "art. 143 alin. (4)–(6)"],
};

const reception: RouteStep = {
  id: "receptie",
  required: true,
  title: t("Recepția la terminarea lucrărilor", "Completion handover", "Oplevering"),
  text: t(
    "Invitați reprezentantul primăriei (F-NOT_07, unde declarați și data începerii). Copia procesului-verbal se înregistrează în Registrul Național al Construcțiilor; până funcționează, se trimite la I.S.C.",
    "Invite a town hall representative (form F-NOT_07, which also states the start date). A copy of the report is registered in the National Construction Register; until that works, send it to the ISC.",
    "Nodig een vertegenwoordiger van het gemeentehuis uit (formulier F-NOT_07, met ook de startdatum). Een kopie van het proces-verbaal wordt in het Nationaal Bouwregister opgenomen; zolang dat niet werkt, stuurt u het naar de ISC.",
  ),
  documents: [
    t("Formularul F-NOT_07", "Form F-NOT_07", "Formulier F-NOT_07"),
    t("Proces-verbal de recepție", "Handover report", "Proces-verbaal van oplevering"),
  ],
  who: t(
    "Constructorul, beneficiarul și reprezentantul primăriei. Înregistrarea cade în sarcina beneficiarului.",
    "Builder, owner and a town hall representative. Registering it is the owner's duty.",
    "Aannemer, opdrachtgever en een vertegenwoordiger van het gemeentehuis. Registratie is de taak van de opdrachtgever.",
  ),
  articles: ["art. 298 alin. (6)", "art. 280 alin. (2)"],
};

const landBook: RouteStep = {
  id: "intabulare",
  required: true,
  title: t("Intabulare", "Land registry", "Kadastrale inschrijving"),
  text: t(
    "Se face pe baza dovezii notificării și a verificării înregistrării în Registrul Național al Construcțiilor.",
    "Based on proof of the notification and a check of the entry in the National Construction Register.",
    "Op basis van het bewijs van de melding en controle van de inschrijving in het Nationaal Bouwregister.",
  ),
  documents: [t("Dovada notificării", "Proof of notification", "Bewijs van de melding")],
  who: t("Proprietarul, de regulă cu un specialist în cadastru.", "The owner, usually with a cadastral surveyor.", "De eigenaar, meestal met een landmeter."),
  articles: ["art. 298 alin. (7)"],
};

const common = [project, submit, decision, start, reception, landBook];

export const N1_STEPS: RouteStep[] = [
  check(
    t(
      "Anexă nouă, exterioară unei locuințe unifamiliale, în intravilan rural, în afara zonelor protejate și a zonelor de protecție, nu într-o localitate rurală din zonă metropolitană; cel mult 50 mp cumulat, inclusiv cele sub 20 mp cu fundație. Prudent: adunați și anexele existente.",
      "A new annex outside a single-family house, in a rural built-up area, outside protected and monument-protection zones, not in a rural place of a metropolitan area; at most 50 m² in total, including those under 20 m² with a foundation. To be safe, count existing annexes too.",
      "Een nieuw bijgebouw buiten een eengezinswoning, in landelijk binnengebied, buiten beschermde zones, niet in een landelijke plaats van een grootstedelijk gebied; samen hoogstens 50 m², ook die onder 20 m² met fundering. Tel voor de zekerheid ook bestaande bijgebouwen mee.",
    ),
    ["art. 294 alin. (2) lit. a) pct. (i)", "art. 294 alin. (5)", "art. 257"],
  ),
  ...common,
];

export const N2_STEPS: RouteStep[] = [
  check(
    t(
      "Extindere sau schimbare de destinație a unor încăperi dintr-o clădire existentă, pentru grup sanitar sau cameră tehnică de cel mult 25 mp, în afara zonelor construite protejate și de protecție a monumentelor. Dacă un modul nou lipit de casă intră aici nu e confirmat: întrebați primăria.",
      "Extending or changing the use of rooms in an existing building to make a bathroom or technical room of at most 25 m², outside protected built and monument-protection zones. Whether a new module joined to the house counts is not confirmed: ask the town hall.",
      "Uitbreiding of functiewijziging van ruimten in een bestaand gebouw voor een sanitaire of technische ruimte van hoogstens 25 m², buiten beschermde bebouwde zones en monumentenzones. Of een nieuwe module tegen het huis meetelt is niet bevestigd: vraag het gemeentehuis.",
    ),
    ["art. 294 alin. (2) lit. b) pct. (x)", "art. 294 alin. (5)", "art. 257"],
  ),
  ...common,
];

export const NH_STEPS: RouteStep[] = [
  check(
    t(
      "O singură locuință unifamilială cu acces și lot propriu, parter sau demisol și parter, fără subsol, cel mult 150 mp desfășurat, în intravilan rural, în afara zonelor protejate, cu proiect-tip sau proiect individual, cu respectarea Ghidului de arhitectură al OAR.",
      "One single-family house with its own access and plot, ground floor or semi-basement plus ground floor, no basement, at most 150 m² gross floor area, in a rural built-up area outside protected zones, with a standard or individual design following the architects' order rural guide.",
      "Eén eengezinswoning met eigen toegang en perceel, begane grond of souterrain met begane grond, zonder kelder, hoogstens 150 m² bruto vloeroppervlak, in landelijk binnengebied buiten beschermde zones, met een type- of individueel ontwerp volgens de landelijke gids van de architectenorde.",
    ),
    ["art. 294 alin. (2) lit. a) pct. (ii)", "art. 294 alin. (5)", "art. 257"],
  ),
  {
    id: "topo",
    required: true,
    title: t("Studiu topografic și geotehnic", "Topographic and soil studies", "Topografisch en geotechnisch onderzoek"),
    text: t(
      "Obligatorii pentru adaptarea proiectului la teren. Formularul de notificare cere și avizul arhitectului-șef de județ.",
      "Mandatory to adapt the design to the plot. The notification form also asks for the county chief architect's opinion.",
      "Verplicht om het ontwerp aan het terrein aan te passen. Het meldingsformulier vraagt ook het advies van de provinciale hoofdarchitect.",
    ),
    documents: [
      t("Studiu topografic", "Topographic study", "Topografisch onderzoek"),
      t("Studiu geotehnic", "Geotechnical study", "Geotechnisch onderzoek"),
      t("Avizul arhitectului-șef de județ", "County chief architect's opinion", "Advies van de provinciale hoofdarchitect"),
    ],
    who: t("Specialiști atestați; arhitectul-șef al județului.", "Certified specialists; the county chief architect.", "Gecertificeerde specialisten; de provinciale hoofdarchitect."),
    articles: ["art. 298 alin. (3)", "art. 294 alin. (2) lit. a) pct. (ii)"],
  },
  ...common,
];
