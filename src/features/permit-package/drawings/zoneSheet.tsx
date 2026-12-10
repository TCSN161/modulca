/**
 * 5.31 — U-01 PLAN DE ÎNCADRARE ÎN ZONĂ (package P3), INDICATIVE.
 * The app has no map data: the sheet gives a framed place for the extract
 * the beneficiary attaches (geoportal ANCPI / PUG plan / cadastral plan,
 * usually 1:2 000–1:10 000), a schematic of the plot in the locality, and the
 * classification data from the dossier, every unknown marked "de completat".
 * DOM SVG in A3 paper mm (420 × 297); the title block is added by the PDF.
 */
import type { PackageInputs, TriState } from "../types";
import { Caption, FS, Hatch, LW } from "./svgKit";

const RED = "#B00020";
const triRo = (v: TriState, yes: string, no: string) => (v === "yes" ? yes : v === "no" ? no : "de confirmat");

function Row({ x, y, k, v }: { x: number; y: number; k: string; v: string }) {
  const todo = /de completat|de confirmat/.test(v);
  return (
    <g>
      <rect x={x} y={y} width={120} height={5} fill="#fff" stroke="#000" strokeWidth={LW.thin} />
      <text x={x + 1.2} y={y + 3.5} fontSize={FS.small}>{k}</text>
      <text x={x + 118.8} y={y + 3.5} fontSize={FS.small} textAnchor="end" fill={todo ? RED : "#000"}>{v}</text>
    </g>
  );
}

export function ZoneSheet({ inp }: { inp: PackageInputs }) {
  const { client, site } = inp;
  const todo = "de completat";
  const rows: [string, string][] = [
    ["Județul", client.county ?? todo],
    ["Unitatea administrativ-teritorială", client.locality ?? todo],
    ["Adresa", client.plotAddress || todo],
    ["Nr. cadastral · carte funciară", client.cadastralNo ? `${client.cadastralNo} · ${client.landBookNo ?? "CF de completat"}` : todo],
    ["Intravilan / extravilan", triRo(site.intravilan, "intravilan", "extravilan")],
    ["Mediu rural / urban", triRo(site.rural, "rural", "urban")],
    ["Localitate rurală în zonă metropolitană", triRo(site.metropolitanArea, "DA", "NU")],
    ["Zonă protejată / protecția monumentelor", triRo(site.protectedArea, "DA", "NU")],
    ["Documentația de urbanism / UTR", site.utr ?? "de completat de arhitect"],
  ];
  // Schematic: built-up area limit, main road, side street, the plot (hatched) and an arrow.
  const fx = 30, fy = 30, fw = 240, fh = 170;
  return (
    <g>
      <rect x={22} y={14.5} width={248} height={7.5} fill="#fff" stroke={RED} strokeWidth={LW.mid} />
      <text x={24} y={19.6} fontSize={FS.normal} fontWeight="bold" fill={RED}>
        INDICATIV — se înlocuiește cu extrasul din planul de încadrare atașat de beneficiar (geoportal ANCPI / PUG)
      </text>

      {/* Frame for the attached extract. */}
      <rect x={fx} y={fy} width={fw} height={fh} fill="#FBFBFB" stroke="#000" strokeWidth={LW.cut} strokeDasharray="4 2" />
      <text x={fx + 3} y={fy + 6} fontSize={FS.small} fill={RED}>Loc pentru extrasul din planul de încadrare în zonă, scara 1:2 000 – 1:10 000 (de atașat de beneficiar)</text>
      {/* Built-up area (intravilan) limit. */}
      <polygon points={`${fx + 28},${fy + 30} ${fx + 200},${fy + 22} ${fx + 222},${fy + 92} ${fx + 190},${fy + 150} ${fx + 50},${fy + 156} ${fx + 18},${fy + 96}`}
        fill="none" stroke="#000" strokeWidth={LW.mid} strokeDasharray="6 1.5 1 1.5" />
      <text x={fx + 32} y={fy + 36} fontSize={FS.small}>limita intravilanului (schematic)</text>
      {/* Roads. */}
      <path d={`M ${fx} ${fy + 100} C ${fx + 80} ${fy + 92}, ${fx + 150} ${fy + 108}, ${fx + fw} ${fy + 96}`} fill="none" stroke="#999" strokeWidth={3} />
      <text x={fx + 6} y={fy + 95} fontSize={FS.small}>drum principal (DJ / DC)</text>
      <path d={`M ${fx + 120} ${fy + 102} L ${fx + 126} ${fy + fh}`} fill="none" stroke="#BBB" strokeWidth={2} />
      <text x={fx + 128} y={fy + 160} fontSize={FS.small}>stradă</text>
      {/* Neighbouring plots and the beneficiary's plot. */}
      {[0, 1, 2, 3].map((i) => <rect key={i} x={fx + 132} y={fy + 108 + i * 11} width={22} height={10} fill="none" stroke="#000" strokeWidth={LW.thin} />)}
      {[0, 1, 2, 3].map((i) => <rect key={i} x={fx + 96} y={fy + 108 + i * 11} width={22} height={10} fill="none" stroke="#000" strokeWidth={LW.thin} />)}
      <rect x={fx + 132} y={fy + 119} width={22} height={10} fill="#fff" stroke="#000" strokeWidth={LW.cut} />
      <Hatch x={fx + 132} y={fy + 119} w={22} h={10} step={1.4} />
      <line x1={fx + 156} y1={fy + 124} x2={fx + 186} y2={fy + 124} stroke={RED} strokeWidth={LW.cut} />
      <polygon points={`${fx + 155},${fy + 124} ${fx + 159},${fy + 122.4} ${fx + 159},${fy + 125.6}`} fill={RED} />
      <text x={fx + 188} y={fy + 123} fontSize={FS.normal} fontWeight="bold" fill={RED}>AMPLASAMENT</text>
      <text x={fx + 188} y={fy + 127} fontSize={FS.small}>{client.cadastralNo ? `nr. cad. ${client.cadastralNo}` : "nr. cadastral de completat"}</text>
      {/* North. */}
      <g>
        <circle cx={fx + fw - 10} cy={fy + 14} r={6} fill="#fff" stroke="#000" strokeWidth={LW.mid} />
        <polygon points={`${fx + fw - 10},${fy + 8} ${fx + fw - 12.4},${fy + 17.5} ${fx + fw - 10},${fy + 15.8} ${fx + fw - 7.6},${fy + 17.5}`} fill="#000" />
        <text x={fx + fw - 10} y={fy + 6.5} fontSize={FS.normal} fontWeight="bold" textAnchor="middle">N</text>
      </g>
      <Caption x={fx + fw / 2} y={fy + fh + 10} title="PLAN DE ÎNCADRARE ÎN ZONĂ" scale="indicativ" />

      {/* Right column: classification data. */}
      <text x={285} y={34} fontSize={FS.normal} fontWeight="bold">Date de încadrare (din dosarul beneficiarului)</text>
      {rows.map(([k, v], i) => <Row key={k} x={285} y={37 + i * 5} k={k} v={v} />)}
      {[
        "Note",
        "Planul de încadrare se face pe extrasul oficial: geoportal ANCPI, planul PUG",
        "sau planul cadastral eliberat de OCPI. Beneficiarul îl atașează; arhitectul",
        "marchează amplasamentul și verifică datele de încadrare.",
        ...(inp.level === "P4"
          ? ["Valorile marcate cu roșu se completează înainte de cererea de CU (F_CU_04).", "Încadrarea: autorizație de construire (CATUC art. 257, Anexa 2 pct. 1.1)."]
          : ["Valorile marcate cu roșu se completează înainte de depunerea notificării.", "Încadrarea juridică: CATUC art. 294 alin. (2) lit. a) pct. (i)."]),
      ].map((t, i) => (
        <text key={i} x={285} y={92 + i * 4} fontSize={FS.small} fontWeight={i === 0 ? "bold" : undefined}>{t}</text>
      ))}
    </g>
  );
}
