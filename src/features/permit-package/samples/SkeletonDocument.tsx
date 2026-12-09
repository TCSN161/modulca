/**
 * 5.25 — one skeleton PDF per level: cover, borderou, then one mock page per
 * item, followed by the real pages generated today where the piece exists
 * (drawings with this level's title block; written parts as made for P2).
 * Real pages carry the same "EXEMPLU" watermark.
 * Call registerPdfFonts() first.
 */
import type { ReactNode } from "react";
import { Document } from "@react-pdf/renderer";
import type { ModuleConfig } from "@/features/design/store";
import { SAMPLE_P2 } from "../sample";
import { drawingSheets, SheetPage } from "../pdf/DrawingSet";
import { CererePage } from "../pdf/CererePage";
import { CarteTehnicaPages, ExploatarePages, GhidRncPage, MontajPages, PvReceptiePage } from "../pdf/HandoverPages";
import { MaterialsPage } from "../pdf/MaterialsPage";
import { FisaPage, MemoriuPages } from "../pdf/MemoriuPages";
import type { PackageInputs } from "../types";
import { BorderouSkeletonPage, CoverPage, ItemPage, ordered } from "./SkeletonPages";
import { sampleOrder } from "./sampleInputs";
import { EXAMPLE_MARK_RO, pdfSafe, type RealRef, type SampleLevel } from "./types";

function realPages(refs: RealRef[], level: { inp: PackageInputs; modules: ModuleConfig[] }, key: string): ReactNode[] {
  const p2 = { ...SAMPLE_P2, watermark: EXAMPLE_MARK_RO };
  const lv = { ...level.inp, watermark: EXAMPLE_MARK_RO };
  const sheets = drawingSheets(lv, level.modules);
  return refs.map((r) => {
    const k = `${key}-${r}`;
    switch (r) {
      case "memoriu": return <MemoriuPages key={k} inp={p2} />;
      case "fisa": return <FisaPage key={k} inp={p2} />;
      case "materiale": return <MaterialsPage key={k} inp={lv} modules={level.modules} />;
      case "montaj": return <MontajPages key={k} inp={p2} />;
      case "exploatare": return <ExploatarePages key={k} inp={p2} />;
      case "pv": return <PvReceptiePage key={k} inp={p2} />;
      case "carte": return <CarteTehnicaPages key={k} inp={p2} />;
      case "rnc": return <GhidRncPage key={k} inp={p2} />;
      case "cerere295": return <CererePage key={k} inp={{ ...p2, project: { ...p2.project, foundation: "screw-piles" } }} />;
      default: {
        const i = sheets.findIndex((sh) => sh.info.number === r);
        return i < 0 ? null : <SheetPage key={k} inp={lv} sheet={sheets[i]} index={i} total={sheets.length} />;
      }
    }
  });
}

export function SkeletonDocument({ level: raw }: { level: SampleLevel }) {
  const level = pdfSafe(raw);
  const order = sampleOrder(level.id);
  return (
    <Document title={`${level.title} — exemplu de structură`} language="ro" author="MCA SRL — ModulCA">
      <CoverPage level={level} inp={order.inp} />
      <BorderouSkeletonPage level={level} inp={order.inp} />
      {ordered(level.items).flatMap((item) => [
        <ItemPage key={item.code + item.title} level={level} inp={order.inp} item={item} realPages={item.real?.length ?? 0} />,
        ...realPages(item.real ?? [], order, item.code + item.title),
      ])}
    </Document>
  );
}

