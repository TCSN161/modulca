/**
 * Instrucțiuni de montaj (by stage, foundation variant a / b / c) and
 * instrucțiuni de exploatare și întreținere — Romanian text templates filled
 * from the package inputs. Pure; the PDF lays them out (pdf/HandoverPages).
 * Draft, not reviewed by an architect or engineer: tolerances, intervals and
 * loads are indicative.
 */
import { roNum } from "./conformity";
import type { TextSection } from "./memoriu";
import type { PackageInputs } from "./types";
import { SUNK_MAINTENANCE_ROWS, sunkProject, sunkSupportsStage } from "./sunkText";
import { isDesignerSigned, isNotification, isPermit } from "./levels";

const SUPPORTS_STAGE: Record<PackageInputs["project"]["foundation"], TextSection> = {
  pads: {
    title: "Etapa 2 — Reazemele, varianta (a): reazeme reglabile așezate",
    paragraphs: ["Fără săpătură de fundație și fără beton turnat pe loc (condiția „fără fundație”, art. 299 alin. 2 lit. c)."],
    bullets: [
      "Se marchează pe teren pozițiile reazemelor după planul de fundare (planșa A-02).",
      "Sub fiecare reazem se nivelează local terenul și se așterne un pat de pietriș de 10 cm, compactat; deasupra, o plăcuță EPDM / DPC.",
      "Se așază reazemele reglabile și se reglează toate la aceeași cotă, sub casetă (15 cm de la teren); verificare cu nivela, abatere admisă orientativ ±5 mm.",
      "Se fotografiază reazemele înainte de așezarea modulului (pentru cartea tehnică).",
    ],
  },
  "screw-piles": {
    title: "Etapa 2 — Reazemele, varianta (b): piloți metalici înșurubați",
    paragraphs: ["Se începe numai după răspunsul scris al primăriei la cererea de încadrare (art. 295 alin. 9), păstrat în cartea tehnică."],
    bullets: [
      "Se marchează pe teren pozițiile piloților după planul de fundare (planșa A-02).",
      "Piloții se înșurubează cu mașina, vertical, până la adâncimea de refuz indicată de furnizor (orientativ 1,0–1,5 m); nu se toarnă beton.",
      "Capetele se reglează la aceeași cotă; verificare cu nivela, abatere admisă orientativ ±5 mm.",
      "Se notează adâncimea fiecărui pilot și se fotografiază (pentru cartea tehnică).",
    ],
  },
  concrete: {
    title: "Etapa 2 — Fundarea, varianta (c): radier din beton armat",
    paragraphs: [
      "ATENȚIE: această variantă are fundație și nu se încadrează la „fără formalități”; se execută numai după notificare (P3) sau autorizație de construire (P4), după proiectul semnat de arhitect și inginer.",
    ],
    bullets: [
      "Se decopertează stratul vegetal, se așterne și se compactează pietrișul (15 cm), apoi folia.",
      "Se montează plasa sudată și se toarnă betonul C20/25 (15 cm); se protejează 7 zile.",
      "Modulul se așază după întărirea betonului, la data indicată de inginer.",
    ],
  },
};

/** 5.31: in P3 (notification) a foundation is allowed — the stage intro says what the engineer confirms instead of the art. 299 / 295 (9) conditions. */
const P3_SUPPORTS_INTRO: Record<PackageInputs["project"]["foundation"], string> = {
  pads: "Variantă fără beton turnat; poziția și numărul reazemelor după planșa A-02, verificate de inginerul structurist.",
  "screw-piles": "Varianta recomandată pentru P3. Adâncimea de înșurubare și capacitatea piloților se confirmă de inginerul structurist (test de înșurubare al furnizorului); se notează în procesul-verbal de lucrări ascunse.",
  concrete: "Se execută numai după detaliile semnate de inginerul structurist (dimensiunile din planșa A-02 sunt orientative); procesul-verbal de lucrări ascunse pentru armătură, înainte de turnare.",
};

function supportsStage(inp: PackageInputs): TextSection {
  const st = SUPPORTS_STAGE[inp.project.foundation];
  return isDesignerSigned(inp.level) ? { ...st, paragraphs: [P3_SUPPORTS_INTRO[inp.project.foundation]] } : st;
}

export function montaj(inp: PackageInputs): TextSection[] {
  const { project } = inp;
  const multi = project.moduleCount > 1;
  return [
    {
      title: "Generalități",
      paragraphs: [
        `Instrucțiunile descriu ordinea lucrărilor pentru ${project.useRo} (${project.moduleCount === 1 ? "un modul" : `${project.moduleCount} module`}, ${roNum(project.builtAreaM2)} m² construiți). Montajul îl face constructorul, după planșele din pachet și după fișele tehnice ale producătorilor; unde acestea diferă, se cere părerea proiectantului.`,
        "Fiecare etapă se fotografiază; fotografiile și procesele-verbale de lucrări ascunse se păstrează în cartea tehnică (cap. B).",
      ],
    },
    {
      title: "Etapa 1 — Pregătirea",
      paragraphs: [],
      bullets: [
        ...(isNotification(inp.level)
          ? ["Lucrările încep numai după termenele notificării (aprobare tacită după 15 zile lucrătoare de la înregistrare + încă 15 zile calendaristice, art. 296), cu panoul de identificare F=02 montat vizibil din drum."]
          : isPermit(inp.level)
            ? ["Lucrările încep numai după emiterea autorizației de construire și după înștiințarea primăriei și a ISC (F_A_08, F_A_09, art. 278), cu panoul de identificare montat (art. 279) și proiectul tehnic de execuție verificat."]
            : []),
        "Se verifică pe teren distanțele față de limitele de proprietate și față de casă (planul de situație) și că nu trec rețele subterane prin zonă.",
        "Se asigură accesul pentru transport și pentru macara / manipulator; se verifică prognoza meteo (fără vânt puternic sau ploaie la ridicare).",
        "Se pregătesc materialele din lista de materiale și declarațiile lor de performanță.",
      ],
    },
    sunkProject(project) ? sunkSupportsStage() : supportsStage(inp),
    {
      title: "Etapa 3 — Livrarea și așezarea modulelor",
      paragraphs: [],
      bullets: [
        "Modulul se ridică numai de punctele de prindere marcate de producător; nimeni nu stă sub sarcină.",
        "Se așază pe reazeme, se verifică orizontalitatea și se fixează cu colțari metalici zincați și șuruburi (fără sudură, fără beton).",
        ...(multi ? ["Modulele alăturate se strâng între ele cu șuruburi prin cadre, cu garnitură de etanșare în rost."] : []),
      ],
    },
    {
      title: "Etapa 4 — Ancorarea la vânt",
      paragraphs: ["Modulul se leagă de reazeme și, unde inginerul o cere pentru zona amplasamentului (CR 1-1-4), de ancore de pământ înșurubate. Numărul și poziția ancorelor: de confirmat de inginer."],
    },
    {
      title: "Etapa 5 — Acoperișul și apele pluviale",
      paragraphs: [],
      bullets: [
        ...(multi ? ["Se închide rostul dintre module cu bandă EPDM lipită continuu."] : []),
        "Se verifică membrana EPDM, aticul și șorțul de tablă; se montează jgheabul și burlanul Ø80 mm.",
        "Apa din burlan se descarcă pe terenul propriu, la cel puțin 1 m de limita vecinului.",
      ],
    },
    ...(project.electrical
      ? [{
          title: "Etapa 6 — Instalația electrică",
          paragraphs: ["Racordul la tabloul locuinței, circuitul separat cu protecție diferențială de 30 mA, tabloul anexei TE-A și verificarea prizei de pământ le face un electrician autorizat ANRE, după schema din planșa IE-01; el predă buletinul de verificare (se păstrează în cartea tehnică)."],
        }]
      : []),
    {
      title: `Etapa ${project.electrical ? 7 : 6} — Verificări finale și recepția`,
      paragraphs: [],
      bullets: [
        "Se verifică ușa și ferestrele (închidere, etanșare), scurgerea apei pe acoperiș, prinderile vizibile.",
        "Se strâng resturile de materiale; terenul din jur se readuce la starea inițială.",
        isPermit(inp.level)
          ? "Titularul autorizației depune înștiințările de terminare F_A_10 (primărie) și F_A_11 (ISC); recepția se face cu procesul-verbal din pachet, cu participarea reprezentantului emitentului autorizației (art. 280)."
          : isNotification(inp.level)
          ? "Beneficiarul depune anunțul F-NOT_07 (data începerii, a finalizării și data propusă pentru recepție); recepția se face cu procesul-verbal din pachet, de executant, beneficiar și reprezentantul primăriei (art. 298 alin. 6)."
          : "Se face recepția la terminarea lucrărilor cu procesul-verbal din pachet (beneficiar + constructor, art. 299 alin. 5).",
      ],
    },
  ];
}

/** Maintenance table rows: when, what. */
export interface MaintenanceRow { when: string; what: string }

export function intretinere(inp: PackageInputs): MaintenanceRow[] {
  return [
    { when: "Lunar", what: inp.project.electrical ? "Se apasă butonul de test al protecției diferențiale (trebuie să declanșeze)." : "Se aerisește și se verifică vizual interiorul (pete de umezeală, mucegai)." },
    { when: "După furtună sau ninsoare abundentă", what: "Se verifică acoperișul, aticul, jgheabul și ancorele; zăpada se îndepărtează cu unelte de plastic dacă stratul depășește grosimea indicată de inginer (orientativ 30 cm)." },
    { when: "Primăvara și toamna", what: "Se curăță jgheabul și burlanul; se verifică membrana EPDM, etanșările ferestrelor și ușii, reazemele (tasări, nivel) și prinderile metalice (rugină)." },
    { when: "Anual", what: "Se verifică lambriul exterior (crăpături, lazură uzată) și instalația electrică (prize, cabluri, aparatul diferențial)." },
    { when: "La 2–4 ani", what: "Se retratează lemnul exterior cu lazură / ulei, după fișa producătorului." },
    { when: "La 10–15 ani", what: "Se verifică starea membranei EPDM și a tâmplăriei; se înlocuiesc garniturile." },
    ...(sunkProject(inp.project) ? SUNK_MAINTENANCE_ROWS : []),
  ];
}

export function exploatare(inp: PackageInputs): TextSection[] {
  const { project } = inp;
  return [
    {
      title: "1. Folosirea construcției",
      paragraphs: [
        `Anexa se folosește ca ${project.useRo}. Schimbarea destinației (de exemplu în locuință permanentă), extinderea sau mutarea pe alt amplasament cer o nouă verificare a încadrării legale (notificare sau autorizație).`,
        `Acoperișul este plat și necirculabil: nu se urcă pe el decât pentru întreținere, pe scândură de repartiție. Înălțimea liberă interioară este de ${roNum(project.clearHeightM)} m.`,
        "Se aerisește zilnic în sezonul rece; se evită uscarea rufelor și încălzirea cu flacără deschisă în interior. Aparatele electrice se alimentează numai din prizele montate, fără prelungitoare înseriate.",
      ],
    },
    {
      title: "2. Întreținere periodică",
      paragraphs: ["Lucrările de mai jos se trec în jurnalul de urmărire din cartea tehnică (data, ce s-a constatat, ce s-a făcut)."],
    },
    {
      title: "3. Urmărirea comportării în exploatare",
      paragraphs: [
        "Proprietarul păstrează și completează la zi cartea tehnică; prevederile ei despre exploatare sunt obligatorii pentru beneficiar și utilizator (art. 530 alin. 4 și 7). La vânzare, cartea tehnică se predă noului proprietar (art. 530 alin. 8).",
        "Semne care cer chemarea constructorului sau a unui specialist: fisuri sau deformări ale pereților, uși care se blochează brusc, apă în interior, tasarea unui reazem, prinderi slăbite după vânt puternic.",
      ],
    },
    {
      title: "4. Demontarea (postutilizarea)",
      paragraphs: [
        project.foundation === "concrete"
          ? "Modulele se demontează în ordinea inversă montajului; radierul de beton se desface ca deșeu de construcții, cu firmă autorizată."
          : sunkProject(project)
            ? "Construcția este demontabilă: modulele se desfac în ordinea inversă montajului, reazemele reglabile se ridică, pietrișul se poate refolosi, drenul se scoate, iar cuva se umple cu pământ și terenul se readuce la starea inițială. Materialele se predau la reciclare pe categorii (lemn, metal, membrane)."
            : "Construcția este demontabilă: modulele se desfac în ordinea inversă montajului, reazemele reglabile se ridică sau piloții se deșurubează, iar terenul se readuce la starea inițială. Materialele se predau la reciclare pe categorii (lemn, metal, membrane).",
      ],
    },
  ];
}
