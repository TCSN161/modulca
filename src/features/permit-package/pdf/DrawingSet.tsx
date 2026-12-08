/**
 * A3 drawing set → one PDF: borderou (A4) + one A3 landscape page per sheet,
 * each with the F_01 title block and the draft stamp.
 */
import type { ReactNode } from "react";
import { Document, Page, Svg, View } from "@react-pdf/renderer";
import type { ModuleConfig } from "@/features/design/store";
import { MODULE_TYPES } from "@/shared/types";
import { ANNEX_TYPES } from "@/features/design/annex/annexTypes";
import { setScale } from "../drawings/geometry";
import { FoundationSheet, PlanSheet, RoofSheet } from "../drawings/planSheets";
import { ElevationSheet, SectionSheet } from "../drawings/viewSheets";
import { sheetsFor } from "../projectData";
import { titleBlockFields } from "../titleBlock";
import type { PackageInputs, SheetInfo } from "../types";
import { svgChildren } from "./svgToPdf";
import { A3_H, A3_W, MM, s, SHEET_MARGIN } from "./theme";
import { DraftStamp, TitleBlock } from "./TitleBlock";

export interface Sheet { info: SheetInfo; tree: ReactNode }

/** The drawing sheets of a package, in borderou order. */
export function drawingSheets(inp: PackageInputs, modules: ModuleConfig[]): Sheet[] {
  const denom = setScale(inp.project);
  const props = { modules, project: inp.project, denom };
  const trees: Record<string, ReactNode> = {
    "A-01": <PlanSheet {...props} />,
    "A-02": <FoundationSheet {...props} />,
    "A-03": <SectionSheet {...props} />,
    "A-04": <ElevationSheet {...props} sides={["south", "north"]} />,
    "A-05": <ElevationSheet {...props} sides={["east", "west"]} />,
    "A-06": <RoofSheet {...props} />,
  };
  return sheetsFor(inp.level, denom).map((info) => ({ info, tree: trees[info.number] }));
}

/** English labels baked into the reused app drawing → Romanian on the legal sheet. */
const RO_WORDS: Record<string, string> = { LEGEND: "LEGENDĂ" };
for (const t of MODULE_TYPES) {
  const annex = ANNEX_TYPES.find((a) => a.roomType === t.id);
  if (annex) { RO_WORDS[t.label] = annex.label.ro; RO_WORDS[t.label.toUpperCase()] = annex.label.ro.toUpperCase(); }
}
export function translateRo(text: string): string {
  if (RO_WORDS[text]) return RO_WORDS[text];
  const typeCount = /^(.+) \((\d+)\)$/.exec(text);
  if (typeCount && RO_WORDS[typeCount[1]]) return `${RO_WORDS[typeCount[1]]} (${typeCount[2]})`;
  return text
    .replace(/^(\d+) modules?$/, (_, n) => `${n} ${n === "1" ? "modul" : "module"}`)
    .replace(/^(\d+) m² total$/, "$1 m² total")
    .replace(/^(\d+)\.(\d+) m²$/, "$1,$2 m²");
}

/** Sheet frame: 20 mm binding margin on the left, 10 mm elsewhere. */
function Frame() {
  return (
    <g>
      <rect x={20} y={10} width={390} height={277} fill="none" stroke="#000" strokeWidth={0.7} />
    </g>
  );
}

export function SheetPage({ inp, sheet, index, total }: { inp: PackageInputs; sheet: Sheet; index: number; total: number }) {
  const f = titleBlockFields(inp, sheet.info, index, total);
  return (
    <Page size={[A3_W, A3_H]} style={s.sheet}>
      <View style={{ position: "absolute", top: 0, left: 0 }}>
        <Svg width={A3_W} height={A3_H} viewBox="0 0 420 297">
          {svgChildren(<g><Frame />{sheet.tree}</g>, translateRo)}
        </Svg>
      </View>
      <View style={{ position: "absolute", right: SHEET_MARGIN, bottom: SHEET_MARGIN }}>
        <View style={{ marginBottom: 1.5 * MM }}><DraftStamp text={f.draft} /></View>
        <TitleBlock f={f} />
      </View>
    </Page>
  );
}

/** Drawing set only (borderou page comes from the package document). */
export function DrawingSetDocument({ inp, modules, borderou }: { inp: PackageInputs; modules: ModuleConfig[]; borderou?: ReactNode }) {
  const sheets = drawingSheets(inp, modules);
  return (
    <Document title={`${inp.project.projectNo} — planșe`} language="ro">
      {borderou}
      {sheets.map((sh, i) => <SheetPage key={sh.info.number} inp={inp} sheet={sh} index={i} total={sheets.length} />)}
    </Document>
  );
}

