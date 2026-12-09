/**
 * A4 written pages shared by the package: page shell (draft bar + footer)
 * and the borderou (list of pieces).
 */
import type { ReactNode } from "react";
import { Page, Text, View } from "@react-pdf/renderer";
import { documentsFor } from "../documents";
import { roDate } from "../projectData";
import { DRAFT_STAMP_RO, PHASE_RO } from "../titleBlock";
import type { PackageInputs, SheetInfo } from "../types";
import { lowHeightWarningRo } from "../lowHeight";
import { DRAFT_RED, INK, MM, MUTED, s } from "./theme";
import { A4_H, A4_W, Watermark } from "./Watermark";

/** A4 page with the draft bar on top and project / page number at the bottom. */
export function WrittenPage({ inp, title, children }: { inp: PackageInputs; title: string; children: ReactNode }) {
  return (
    <Page size="A4" style={s.page}>
      <Text style={s.draftBar} fixed>{`${DRAFT_STAMP_RO} — nu este aviz juridic`}</Text>
      <Text style={s.h1}>{title}</Text>
      <Text style={[s.small, { marginBottom: 8 }]}>
        {`${inp.project.projectTitle} · proiect nr. ${inp.project.projectNo} · faza ${PHASE_RO[inp.level]} · ${roDate(inp.project.date)}`}
      </Text>
      {children}
      <View style={s.footer} fixed>
        <Text>{`MCA SRL — ModulCA · ${inp.project.projectNo}`}</Text>
        <Text render={({ pageNumber, totalPages }) => `pagina ${pageNumber} / ${totalPages}`} />
      </View>
      <Watermark text={inp.watermark} width={A4_W} height={A4_H} />
    </Page>
  );
}

/** Boxed warning when a lived-in use sits on the low module (lowHeight.ts); nothing otherwise. */
export function LowHeightWarning({ inp }: { inp: PackageInputs }) {
  const w = lowHeightWarningRo(inp.project);
  if (!w) return null;
  return (
    <View wrap={false} style={{ borderWidth: 0.8, borderColor: DRAFT_RED, padding: 4, marginVertical: 6 }}>
      <Text style={{ fontSize: 9.5, color: DRAFT_RED, fontWeight: 700 }}>{w}</Text>
    </View>
  );
}

function Row({ no, title, note, bold }: { no: string; title: string; note?: string; bold?: boolean }) {
  return (
    <View style={{ flexDirection: "row", borderBottomWidth: 0.4, borderColor: "#999", paddingVertical: 2.2 }}>
      <Text style={{ width: 16 * MM, fontSize: 9.5, fontWeight: bold ? 700 : 400 }}>{no}</Text>
      <Text style={{ flexGrow: 1, flexShrink: 1, fontSize: 9.5, fontWeight: bold ? 700 : 400 }}>{title}</Text>
      {note ? <Text style={{ width: 40 * MM, fontSize: 8.5, color: MUTED, textAlign: "right" }}>{note}</Text> : null}
    </View>
  );
}

/** Borderou: written pieces in this PDF, drawn sheets, then what is still to come. */
export function BorderouPage({ inp, sheets }: { inp: PackageInputs; sheets: SheetInfo[] }) {
  const docs = documentsFor(inp.level, inp.project.foundation);
  const written = docs.filter((d) => d.kind === "written" && d.status === "ready");
  const planned = docs.filter((d) => d.status === "planned");
  return (
    <WrittenPage inp={inp} title="Borderou">
      <Text style={s.p}>{`Beneficiar: ${inp.client.fullName}. Amplasament: ${inp.client.plotAddress}.`}</Text>
      <LowHeightWarning inp={inp} />
      <Text style={s.h2}>A. Piese scrise</Text>
      {written.map((d, i) => (
        <Row key={d.id} no={`${i + 1}.`} title={d.title.ro} note={d.signer === "client" ? "semnează beneficiarul" : undefined} />
      ))}
      <Text style={s.h2}>B. Piese desenate (format A3)</Text>
      {sheets.map((sh) => <Row key={sh.number} no={sh.number} title={sh.titleRo} note={`scara ${sh.scale}`} />)}
      {planned.length > 0 && (
        <View>
          <Text style={s.h2}>C. Piese în pregătire (se livrează ulterior)</Text>
          {planned.map((d) => <Row key={d.id} no="—" title={d.title.ro} />)}
        </View>
      )}
      <Text style={[s.small, { marginTop: 10, color: INK }]}>
        Documentația este întocmită pentru încadrarea în CATUC (Legea 169/2026) art. 299 alin. (2) lit. c) — anexă fără formalități.
        Beneficiarul răspunde de respectarea condițiilor, în solidar cu proiectanții și executanții (art. 299 alin. 4).
      </Text>
    </WrittenPage>
  );
}
