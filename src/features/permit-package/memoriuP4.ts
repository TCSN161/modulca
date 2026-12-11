/**
 * 5.32 — P4 written parts (Romanian):
 *   memoriuCu — the short description of the investment attached to F_CU_04;
 *   memoriuGeneralP4 — the architecture technical report of the D.T.A.C.,
 *   after CATUC Anexa 2 pct. 1.4.2 a)–k) (state of the plot, the works,
 *   technical solutions and urban rules, cultural elements, quality
 *   requirements, access, parking, utilities, waste, neighbours, environment).
 * Reuses the P3 memoriu-sinteză sections (structure, finishes,
 * installations, fire, energy, quality) — one text source. Draft: signed by
 * the architect (TNA) only after review; "………" = to fill in.
 */
import { roNum } from "./conformity";
import { p4Eligibility, type P4Reason } from "./levelsP4";
import type { TextSection } from "./memoriu";
import { areaBalance, memoriuP3 } from "./memoriuP3";
import { roDate } from "./projectData";
import { rowLength } from "@/features/design/sharedWalls";
import { worksRo } from "./notification";
import { FIRM, PHASE_RO } from "./titleBlock";
import type { PackageInputs } from "./types";

const m2 = (v?: number) => (v === undefined ? "……… m²" : `${roNum(v)} m²`);
const pct = (v?: number) => (v === undefined ? "……… %" : `${roNum(v)} %`);
/** 5.33e: outside length of n modules in plan (n × 2,75 + 0,25 m; one module "3"). */
const planM = (n: number) => { const v = rowLength(n); return Number.isInteger(v) ? String(v) : roNum(v); };

export const P4_REASON_RO: Record<P4Reason, string> = {
  urban: "terenul este în localitate urbană (art. 294 și 299 privesc doar mediul rural)",
  protected: "terenul este în zonă construită protejată / zonă de protecție a monumentelor",
  metropolitan: "localitatea rurală este în zonă metropolitană (exclusă de art. 294 alin. 2 lit. a pct. i)",
  area: "suprafața anexelor, cumulată, depășește 50 m²",
  extravilan: "terenul este în extravilan (construirea e limitată; CU decide)",
  "site-unknown": "datele terenului nu sunt complete; încadrarea o confirmă CU",
};

/** Why the building permit (Romanian bullets). */
export function permitReasonsRo(inp: PackageInputs): string[] {
  const e = p4Eligibility(inp);
  const lines = e.reasons.map((r) => P4_REASON_RO[r]);
  if (e.lighter) lines.push(`Atenție: după datele declarate ar fi suficient pachetul ${e.lighter}; autorizația se cere doar dacă CU sau beneficiarul o impun.`);
  return lines.length ? lines : ["traseul de autorizare îl confirmă certificatul de urbanism"];
}

/** Descrierea succintă a investiției — attached to the CU request (F_CU_04). */
export function memoriuCu(inp: PackageInputs): TextSection[] {
  const { client, site, project } = inp;
  const b = areaBalance(inp);
  return [
    {
      title: "1. Obiectul cererii",
      paragraphs: [`Se solicită certificatul de urbanism în scopul obținerii autorizației de construire pentru: ${worksRo(inp)}.`],
    },
    {
      title: "2. Amplasamentul",
      paragraphs: [
        `${client.plotAddress}${client.cadastralNo ? `, nr. cadastral ${client.cadastralNo}` : ""}${client.landBookNo ? `, CF nr. ${client.landBookNo}` : ""}. Suprafața terenului: ${m2(b.plotM2)}. ${site.utr ? `Reglementare: ${site.utr}.` : "UTR din PUG: de completat."}`,
        `Pe teren există locuința${b.houseScM2 !== undefined ? ` (Sc ≈ ${m2(b.houseScM2)})` : ""}${b.otherAnnexesM2 ? ` și anexe cu Sc = ${m2(b.otherAnnexesM2)}` : ""}. Accesul se face din accesul existent al parcelei.`,
      ],
    },
    {
      title: "3. Investiția propusă",
      paragraphs: [],
      bullets: [
        `Funcțiunea: anexă — ${project.useRo}; regim de înălțime parter; acoperiș plat.`,
        `${project.moduleCount === 1 ? "Un modul prefabricat" : `${project.moduleCount} module prefabricate`} din lemn, ${planM(project.gridCols)} × ${planM(project.gridRows)} m în plan; Sc = Sd = ${m2(b.annexScM2)}, Su = ${m2(b.annexSuM2)}; H max = ${roNum(project.totalHeightM)} m de la teren.`,
        `POT propus: ${pct(b.potProposed)} · CUT propus: ${b.cutProposed === undefined ? "………" : roNum(b.cutProposed, 3)} (locuința socotită cu parter, de corectat de arhitect).`,
        `Utilități: ${project.electrical ? "energie electrică din tabloul locuinței (fără branșament nou)" : "fără instalații"}; fără apă, canalizare sau gaz; apele pluviale pe terenul propriu.`,
      ],
    },
    {
      title: "4. Încadrarea propusă",
      paragraphs: ["Autorizație de construire (CATUC art. 257, conținutul proiectului după Anexa 2), pentru că:"],
      bullets: permitReasonsRo(inp),
    },
  ];
}

/** Memoriu tehnic general (arhitectură) — D.T.A.C., CATUC Anexa 2 pct. 1.4.2. */
export function memoriuGeneralP4(inp: PackageInputs): TextSection[] {
  const { client, site, project } = inp;
  const b = areaBalance(inp);
  const p3 = memoriuP3(inp);
  const sec = (n: string) => p3.find((s) => s.title.startsWith(`${n}.`))!;
  const protectedZone = site.protectedArea === "yes";
  return [
    {
      title: "1. Date generale",
      paragraphs: [],
      bullets: [
        `Denumirea lucrării: ${project.projectTitle}`,
        `Amplasament: ${client.plotAddress}${client.cadastralNo ? `, nr. cadastral ${client.cadastralNo}` : ""}`,
        `Beneficiar: ${client.fullName}`,
        `Proiectant general: arhitect cu drept de semnătură (TNA) — conform listei proiectanților; specialități: structură, instalații. Documentație întocmită cu ${FIRM.name}.`,
        `Faza: ${PHASE_RO[inp.level]} · Proiect nr. ${project.projectNo} · Data: ${roDate(project.date)}`,
        "Certificat de urbanism nr. ……… din ……… emis de ……… (se completează după emitere).",
      ],
    },
    { title: "2. Regimul de autorizare", paragraphs: ["Lucrarea necesită autorizație de construire (CATUC art. 257; conținutul-cadru al proiectului: Anexa 2), pentru că:"], bullets: permitReasonsRo(inp) },
    {
      title: "3. a) Descrierea stării inițiale a terenului",
      paragraphs: [
        `Terenul are ${m2(b.plotM2)} (extras CF nr. ${client.landBookNo ?? "………"}), ${site.intravilan === "yes" ? "în intravilan" : "intravilan / extravilan: de confirmat"}, ${site.rural === "no" ? "în localitate urbană" : site.rural === "yes" ? "în localitate rurală" : "urban / rural: de confirmat"}. Pe teren există locuința${b.houseScM2 !== undefined ? ` (Sc ≈ ${m2(b.houseScM2)})` : ""} și ${b.otherAnnexesM2 ? `anexe cu Sc = ${m2(b.otherAnnexesM2)}` : "nicio altă anexă declarată"} (planșa U-02).`,
        "Relieful, cotele terenului natural în sistem absolut, plantațiile și rețelele existente se preiau din ridicarea topografică în Stereo 70 vizată OCPI (de atașat); fotografiile terenului (minimum două) însoțesc planul de situație existent.",
      ],
    },
    {
      title: "4. b) Descrierea lucrărilor",
      paragraphs: [
        `Se propune ${worksRo(inp)}. Construcția se amplasează conform planului de situație propus (planșa A-00). Se păstrează locuința, accesul, împrejmuirea și plantațiile existente; nu se desființează construcții.`,
        `Compunerea: ${project.moduleCount === 1 ? "un spațiu" : `${project.moduleCount} spații alăturate`} pe module de 3,00 × 3,00 m (interior 2,50 × 2,50 m pe modul), parter, acoperiș plat; funcțiunile pe planșa A-01.`,
      ],
    },
    {
      title: "5. c) Soluții tehnice și respectarea reglementărilor urbanistice",
      paragraphs: [
        `Bilanț: Sc anexă ${m2(b.annexScM2)}, Sd ${m2(b.annexSdM2)}, Su ${m2(b.annexSuM2)}; POT existent ${pct(b.potExisting)} → propus ${pct(b.potProposed)}; CUT existent ${b.cutExisting === undefined ? "………" : roNum(b.cutExisting, 3)} → propus ${b.cutProposed === undefined ? "………" : roNum(b.cutProposed, 3)}. Valorile maxime admise (POT, CUT, H max, retrageri) se trec de arhitect din CU / RLU: POT max ……… %, CUT max ………, H max ……… m.`,
        `Distanțe: anexa la cel puțin ${site.distanceToBoundaryM !== undefined ? `${roNum(site.distanceToBoundaryM)} m` : "……… m"} de limitele de proprietate (Codul civil art. 612, 615; RLU) — planșa A-00.`,
        ...sec("7").paragraphs,
        "Peisaj și vegetație: se păstrează vegetația existentă; terenul din jurul anexei se readuce la starea inițială după montaj. Mobilier urban: nu e cazul. Împrejmuiri: nu se modifică.",
      ],
    },
    {
      title: "6. d) Protejarea elementelor cu valoare culturală",
      paragraphs: [
        protectedZone
          ? "Terenul este în zonă protejată: volumetria, materialele și culorile se supun avizului Direcției Județene pentru Cultură; arhitectul adaptează finisajele (de ex. lambriu și tâmplărie în culori din paleta zonei) și justifică inserția prin fotografii ale frontului stradal (planșa de inserție)."
          : site.protectedArea === "unknown"
            ? "Zona protejată nu este confirmată: CU stabilește dacă e nevoie de avizul de cultură."
            : "Terenul nu este în zonă protejată și nu are elemente cu valoare culturală: nu e cazul.",
      ],
    },
    { title: "7. e) Exigențe de calitate (Legea 10/1995)", paragraphs: [...sec("9").paragraphs, ...sec("10").paragraphs], bullets: sec("11").bullets },
    {
      title: "8. f) Accesul din drumul public",
      paragraphs: [`Accesul pietonal se face din accesul existent al parcelei, din ${site.roadAccess === "county-national" ? "drumul județean / național (acordul administratorului drumului și al poliției rutiere — lista avizelor)" : "strada locală"}. Nu se creează acces nou; transportul modulelor și macaraua se organizează pe parcelă sau cu acordul primăriei pentru ocuparea temporară a domeniului public.`],
    },
    { title: "9. g) Locuri de parcare", paragraphs: ["Anexa nu generează locuri de parcare noi (funcțiune personală, fără public); se verifică normativul local de parcare din RLU."] },
    { title: "10. h) Echiparea cu utilități, iluminat", paragraphs: sec("8").paragraphs },
    { title: "11. i) Colectarea selectivă a deșeurilor", paragraphs: sec("12").paragraphs },
    {
      title: "12. j) Relațiile cu vecinătățile, împrejmuiri",
      paragraphs: ["Anexa respectă distanțele din Codul civil (art. 612, 615) și din RLU; apele pluviale se descarcă pe terenul propriu, la cel puțin 1 m de limita vecinului (art. 611). Nu se modifică împrejmuirea. Fundația nu influențează construcțiile vecine (fără excavații adânci); expertiza influenței asupra vecinătăților nu este necesară — de confirmat de inginer."],
    },
    {
      title: "13. k) Protecția mediului",
      paragraphs: ["Construcție din lemn, demontabilă, fără emisii în exploatare; deșeurile din execuție se colectează selectiv. Punctul de vedere al APM se obține după CU (lista avizelor)."],
    },
    { title: "14. Sistemul constructiv", paragraphs: sec("6").paragraphs },
    {
      title: "15. Mențiuni",
      paragraphs: [
        "Ciornă generată automat după datele proiectului; se semnează numai după verificarea de către arhitectul cu drept de semnătură. Nu este aviz juridic. Valorile „………” se completează de proiectanți, după CU, ridicarea topo și studiul geotehnic.",
        "Memoriile pe specialități (structură, instalații) și documentația geotehnică verificată fac parte din D.T.A.C. și se semnează de inginerii respectivi.",
      ],
    },
  ];
}
