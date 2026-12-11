/**
 * 5.32 — P4 specialty reports (CATUC Anexa 2 pct. 1.6.1) as STRUCTURED
 * PLACEHOLDERS: what the app knows is written; every value only an engineer
 * can give is a "………" field with its unit and source (code / study). The
 * engineer completes, checks and signs; nothing here is a calculation.
 * Structure (rezistență), electrical installations, sanitary / heating
 * (not applicable unless the engineer adds them). Romanian text.
 */
import { roNum } from "./conformity";
import { FOUNDATION_294_RO } from "./conformity294";
import { rowLength } from "@/features/design/sharedWalls";
import type { TextSection } from "./memoriu";
import type { PackageInputs } from "./types";

export interface SpecialtyReport {
  id: "structura" | "instalatii-electrice" | "instalatii-sanitare-termice";
  title: string;
  /** Who completes and signs. */
  signerRo: string;
  sections: TextSection[];
  /** Fields the engineer fills in: label, unit / source. */
  fields: { label: string; hint: string }[];
}

const F = "………";
/** 5.33e: outside length of n modules in plan (n × 2,75 + 0,25 m; one module "3"). */
const planM = (n: number) => { const v = rowLength(n); return Number.isInteger(v) ? String(v) : roNum(v); };

export function specialtyReports(inp: PackageInputs): SpecialtyReport[] {
  const p = inp.project;
  const county = inp.client.county ? `județul ${inp.client.county}` : "județul amplasamentului";
  const reports: SpecialtyReport[] = [
    {
      id: "structura",
      title: "Memoriu tehnic de specialitate — rezistență și stabilitate",
      signerRo: "Inginer constructor (proiectant de structură); verificator atestat A1, dacă proiectantul o cere",
      sections: [
        {
          title: "1. Date de intrare din proiect",
          paragraphs: [],
          bullets: [
            `Construcție parter, ${p.moduleCount === 1 ? "un modul" : `${p.moduleCount} module`} prefabricate din lemn C24, ${planM(p.gridCols)} × ${planM(p.gridRows)} m în plan, H max ${roNum(p.totalHeightM)} m, acoperiș plat.`,
            "Pereți din cadre de lemn de 25 cm (montanți la max. 62,5 cm) contravântuiți cu OSB; casetă de pardoseală 25 cm; grinzi de acoperiș din lemn; prinderi numai mecanice.",
            `Fundație: ${FOUNDATION_294_RO[p.foundation]} (planșa A-02, de principiu).`,
          ],
        },
        {
          title: "2. Încadrare și acțiuni (de completat de inginer)",
          paragraphs: [`Valorile se iau pentru ${county} din codurile în vigoare și din studiul geotehnic verificat.`],
        },
        {
          title: "3. Soluția structurală — descriere și justificare",
          paragraphs: [
            "Stabilitatea fiecărui modul este asigurată de diafragmele pereților (OSB pe cadre de lemn) și de șaiba planșeelor. Modulele alăturate se solidarizează prin șuruburi prin cadre. Ancorarea la vânt: colțari metalici modul–fundație și, unde e nevoie, ancore de pământ înșurubate.",
            `${F} (inginerul descrie și justifică soluția, condițiile speciale de realizare și limitările — Anexa 2 pct. 1.6.1).`,
          ],
        },
        {
          title: "4. Fundarea",
          paragraphs: [`Terenul de fundare și presiunea admisibilă: ${F} (din studiul geotehnic). Adâncimea de fundare / de înșurubare: ${F} m. ${p.foundation === "concrete" ? "Radier: grosime, armare și beton se dimensionează aici." : "Piloți / reazeme: capacitatea se confirmă prin testul de înșurubare al furnizorului."}`],
        },
        {
          title: "5. Verificări și mențiuni",
          paragraphs: [
            "Breviarul de calcul nu este cerut la faza D.T.A.C. pentru CC1–CC2 (Anexa 2 pct. 1.6.4 îl cere doar la CC3 / CC4); se predă cu proiectul tehnic de execuție.",
            `Categoria de importanță: ${F} (propus D). Clasa de consecințe: ${F} (propus CC1). Cerințe de verificare: ${F}.`,
          ],
        },
      ],
      fields: [
        { label: "Zona și valoarea caracteristică a încărcării din zăpadă s0,k", hint: "kN/m² — CR 1-1-3" },
        { label: "Presiunea de referință a vântului qb", hint: "kPa — CR 1-1-4" },
        { label: "Accelerația terenului ag · perioada de control Tc", hint: "g · s — P 100-1" },
        { label: "Adâncimea de îngheț", hint: "m — STAS 6054" },
        { label: "Terenul de fundare · presiunea convențională", hint: "kPa — studiul geotehnic verificat Af" },
        { label: "Categoria de importanță · clasa de consecințe", hint: "HG 766/1997 · propus D / CC1" },
      ],
    },
    {
      id: "instalatii-electrice",
      title: "Memoriu tehnic de specialitate — instalații electrice",
      signerRo: "Inginer de instalații electrice / electrician autorizat ANRE (proiectare); verificator atestat Ie, dacă e cerut",
      sections: p.electrical
        ? [
            {
              title: "1. Soluția (din proiect, planșa IE-01)",
              paragraphs: [
                "Alimentare din tabloul locuinței, circuit separat protejat cu RCBO C16 A / 30 mA, cablu 3×2,5 mm² în tub de protecție până la tabloul anexei TE-A; circuit de iluminat C10 A (3×1,5 mm²) și circuit de prize C16 A (3×2,5 mm²); iluminat LED, aplică exterioară IP44; conductorul de protecție la priza de pământ a locuinței.",
              ],
            },
            {
              title: "2. De completat de proiectant",
              paragraphs: [`Puterea instalată / absorbită: ${F} kW / ${F} kW. Rezistența prizei de pământ: ${F} Ω (≤ 4 Ω cerut de I 7). Căderea de tensiune pe circuitul de alimentare: ${F} %. Protecția la trăsnet: ${F} (de regulă nu e necesară — evaluare după I 7).`],
            },
          ]
        : [{ title: "1. Soluția", paragraphs: ["Anexa nu are instalații electrice. Nu e cazul."] }],
      fields: p.electrical
        ? [
            { label: "Puterea instalată · absorbită", hint: "kW — I 7" },
            { label: "Rezistența prizei de pământ", hint: "Ω — I 7 (≤ 4 Ω)" },
            { label: "Căderea de tensiune pe alimentare", hint: "% — I 7" },
          ]
        : [],
    },
    {
      id: "instalatii-sanitare-termice",
      title: "Memoriu tehnic de specialitate — instalații sanitare și termice",
      signerRo: "Inginer de instalații (doar dacă se adaugă apă, canalizare sau încălzire centrală)",
      sections: [
        {
          title: "1. Soluția",
          paragraphs: [
            "Anexa nu are instalații de apă, canalizare sau gaz; încălzirea, dacă există, este electrică, cu termostat (memoriul de instalații electrice). Apele pluviale se descarcă pe terenul propriu.",
            `Dacă beneficiarul cere apă / canalizare: branșament / racord ${F}, schemă ${F} — se completează de inginerul de instalații și se adaugă planul de branșamente (U-03).`,
          ],
        },
      ],
      fields: [],
    },
  ];
  return reports;
}
