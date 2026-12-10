/**
 * 5.32 — the whole P4 package (building permit) as one PDF, by stage:
 *   cover (foaie de capăt + designers / checkers) · borderou by stage;
 *   1 CU: F_CU_04, memoriu pentru CU, sheets CU-1 / CU-2 (zone + site plan);
 *   2 avize: the working list by location;
 *   3 D.T.A.C.: F_A_01, F_A_03, fees, images, memoriu general, specialty
 *     reports, materials, the A3 drawing set (U-01 … IE-01, with U-03);
 *   4 execution: F_A_08 / F_A_09, montaj, exploatare, F_A_10 / F_A_11,
 *     PV recepție, cartea tehnică, ghid RNC.
 * Reuses the P2 / P3 pages; only the level changes their text.
 * Call registerPdfFonts() first. Not on sale: documents only.
 */
import { Document } from "@react-pdf/renderer";
import type { ModuleConfig } from "@/features/design/store";
import { costLines } from "../cost";
import { permitNotice } from "../permitNotices";
import { fA01, fA03, fCu04 } from "../permitForms";
import type { PackageInputs } from "../types";
import { drawingSheets, SheetPage, type Sheet } from "./DrawingSet";
import { FormPage } from "./FormPages";
import { CarteTehnicaPages, ExploatarePages, GhidRncPage, MontajPages, PvReceptiePage } from "./HandoverPages";
import { MaterialsPage } from "./MaterialsPage";
import { AvizePage, FeesPage } from "./P4Lists";
import { CuMemoriuPage, MemoriuGeneralPages, P4BorderouPage, P4CoverPage, SpecialtyPages, StagePage } from "./P4Pages";
import { ImagesPage } from "./PresentationPages";

/** Indicative value of the works without VAT: the app estimate without the design fee. */
export function worksValueEur(inp: PackageInputs, modules: ModuleConfig[]): number {
  return costLines(inp, modules).lines.filter((l) => !l.total && !l.label.startsWith("Proiectare")).reduce((sum, l) => sum + l.eur, 0);
}

/** The CU annexes: the zone plan and the proposed site plan, renumbered CU-1 / CU-2. */
export function cuSheets(sheets: Sheet[]): Sheet[] {
  const pick = (n: string, to: string, title: string) => {
    const sh = sheets.find((x) => x.info.number === n);
    return sh ? [{ ...sh, info: { ...sh.info, number: to, titleRo: title } }] : [];
  };
  return [
    ...pick("U-01", "CU-1", "Plan de încadrare în zonă (anexă la F_CU_04)"),
    ...pick("A-00", "CU-2", "Plan de situație cu amplasamentul propus (anexă la F_CU_04)"),
  ];
}

const CU_PHASE = "C.U. — anexă la cererea F_CU_04";

export function P4PackageDocument({ inp, modules }: { inp: PackageInputs; modules: ModuleConfig[] }) {
  const sheets = drawingSheets(inp, modules);
  const cu = cuSheets(sheets);
  return (
    <Document title={`${inp.project.projectNo} — pachet ${inp.level}`} language="ro" author="MCA SRL — ModulCA">
      <P4CoverPage inp={inp} modules={modules} />
      <P4BorderouPage inp={inp} cuSheets={cu.map((sh) => sh.info)} sheets={sheets.map((sh) => sh.info)} />
      {/* Stage 1 — CU */}
      <StagePage inp={inp} stage={1} />
      <FormPage inp={inp} doc={fCu04(inp)} />
      <CuMemoriuPage inp={inp} />
      {cu.map((sh, i) => <SheetPage key={sh.info.number} inp={inp} sheet={sh} index={i} total={cu.length} phase={CU_PHASE} />)}
      {/* Stage 2 — avize */}
      <AvizePage inp={inp} />
      {/* Stage 3 — D.T.A.C. */}
      <StagePage inp={inp} stage={3} />
      <FormPage inp={inp} doc={fA01(inp)} />
      <FormPage inp={inp} doc={fA03(inp)} />
      <FeesPage inp={inp} worksValueEur={worksValueEur(inp, modules)} />
      <ImagesPage inp={inp} modules={modules} />
      <MemoriuGeneralPages inp={inp} />
      <SpecialtyPages inp={inp} />
      <MaterialsPage inp={inp} modules={modules} />
      {sheets.map((sh, i) => <SheetPage key={sh.info.number} inp={inp} sheet={sh} index={i} total={sheets.length} />)}
      {/* Stage 4 — execution and reception (models) */}
      <StagePage inp={inp} stage={4} />
      <FormPage inp={inp} doc={permitNotice(inp, "F_A_08")} />
      <FormPage inp={inp} doc={permitNotice(inp, "F_A_09")} />
      <MontajPages inp={inp} />
      <ExploatarePages inp={inp} />
      <FormPage inp={inp} doc={permitNotice(inp, "F_A_10")} />
      <FormPage inp={inp} doc={permitNotice(inp, "F_A_11")} />
      <PvReceptiePage inp={inp} />
      <CarteTehnicaPages inp={inp} />
      <GhidRncPage inp={inp} />
    </Document>
  );
}
