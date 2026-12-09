/**
 * The whole P2 package as one PDF, in borderou order: cover (5.27), borderou,
 * images + estimated cost (5.27), memoriu
 * tehnic simplificat, fișa de conformitate art. 299, listă de materiale,
 * montaj, exploatare, PV recepție, cartea tehnică, ghid RNC, the art. 295 (9)
 * request (screw piles only), then the A3 drawing set.
 * Call registerPdfFonts() first (browser: default folder; Node: absolute path).
 */
import { Document } from "@react-pdf/renderer";
import type { ModuleConfig } from "@/features/design/store";
import type { PackageInputs } from "../types";
import { drawingSheets, SheetPage } from "./DrawingSet";
import { CererePage } from "./CererePage";
import { CarteTehnicaPages, ExploatarePages, GhidRncPage, MontajPages, PvReceptiePage } from "./HandoverPages";
import { MaterialsPage } from "./MaterialsPage";
import { FisaPage, MemoriuPages } from "./MemoriuPages";
import { BorderouPage } from "./WrittenPages";
import { CostPage, CoverPage, ImagesPage } from "./PresentationPages";

export function P2PackageDocument({ inp, modules }: { inp: PackageInputs; modules: ModuleConfig[] }) {
  const sheets = drawingSheets(inp, modules);
  return (
    <Document title={`${inp.project.projectNo} — pachet ${inp.level}`} language="ro" author="MCA SRL — ModulCA">
      <CoverPage inp={inp} modules={modules} />
      <BorderouPage inp={inp} sheets={sheets.map((sh) => sh.info)} />
      <ImagesPage inp={inp} modules={modules} />
      <CostPage inp={inp} modules={modules} />
      <MemoriuPages inp={inp} />
      <FisaPage inp={inp} />
      <MaterialsPage inp={inp} modules={modules} />
      <MontajPages inp={inp} />
      <ExploatarePages inp={inp} />
      <PvReceptiePage inp={inp} />
      <CarteTehnicaPages inp={inp} />
      <GhidRncPage inp={inp} />
      {inp.project.foundation === "screw-piles" && <CererePage inp={inp} />}
      {sheets.map((sh, i) => <SheetPage key={sh.info.number} inp={inp} sheet={sh} index={i} total={sheets.length} />)}
    </Document>
  );
}

/** File name, e.g. "MCA-2026-0001-P2.pdf". */
export const packageFileName = (inp: PackageInputs) => `${inp.project.projectNo}-${inp.level}.pdf`;
