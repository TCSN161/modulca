/**
 * 5.31 — the whole P3 package (annex by notification) as one PDF, in
 * borderou order: foaie de capăt with the designers' list, borderou, forms
 * (F-NOT_01, F=02), images, memoriu-sinteză, fișa art. 294, the P2 hand-over
 * pieces (materials, montaj, exploatare, PV recepție with the town hall,
 * cartea tehnică, ghid RNC), the F-NOT_07 model, then the A3 drawing set
 * (U-01 … IE-01). Reuses the P2 pages; only the level changes the text.
 * `PermitPackageDocument` picks P2 or P3 from `inp.level`.
 * Call registerPdfFonts() first.
 */
import { Document } from "@react-pdf/renderer";
import type { ModuleConfig } from "@/features/design/store";
import type { PackageInputs } from "../types";
import { drawingSheets, SheetPage } from "./DrawingSet";
import { CarteTehnicaPages, ExploatarePages, GhidRncPage, MontajPages, PvReceptiePage } from "./HandoverPages";
import { MaterialsPage } from "./MaterialsPage";
import { FNot01Page, FNot07Page, PanelF02Page } from "./FormPages";
import { Fisa294Page, MemoriuSintezaPages, P3CoverPage } from "./P3Pages";
import { P2PackageDocument } from "./P2Package";
import { P4PackageDocument } from "./P4Package";
import { ImagesPage } from "./PresentationPages";
import { BorderouPage } from "./WrittenPages";

export function P3PackageDocument({ inp, modules }: { inp: PackageInputs; modules: ModuleConfig[] }) {
  const sheets = drawingSheets(inp, modules);
  return (
    <Document title={`${inp.project.projectNo} — pachet ${inp.level}`} language="ro" author="MCA SRL — ModulCA">
      <P3CoverPage inp={inp} modules={modules} />
      <BorderouPage inp={inp} sheets={sheets.map((sh) => sh.info)} />
      <FNot01Page inp={inp} />
      <PanelF02Page inp={inp} modules={modules} />
      <ImagesPage inp={inp} modules={modules} />
      <MemoriuSintezaPages inp={inp} />
      <Fisa294Page inp={inp} />
      <MaterialsPage inp={inp} modules={modules} />
      <MontajPages inp={inp} />
      <ExploatarePages inp={inp} />
      <PvReceptiePage inp={inp} />
      <CarteTehnicaPages inp={inp} />
      <GhidRncPage inp={inp} />
      <FNot07Page inp={inp} />
      {sheets.map((sh, i) => <SheetPage key={sh.info.number} inp={inp} sheet={sh} index={i} total={sheets.length} />)}
    </Document>
  );
}

/** One entry point for the generator: the level switch (P2 fără formalități / P3 notificare / 5.32: P4 autorizație). */
export function PermitPackageDocument({ inp, modules }: { inp: PackageInputs; modules: ModuleConfig[] }) {
  if (inp.level === "P4") return <P4PackageDocument inp={inp} modules={modules} />;
  return inp.level === "P3" ? <P3PackageDocument inp={inp} modules={modules} /> : <P2PackageDocument inp={inp} modules={modules} />;
}
