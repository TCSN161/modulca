/**
 * 5.31 — P3 forms as A4 pages: F-NOT_01 (notificare), F-NOT_07 (finalizare +
 * invitație la recepție) and F=02 (panoul de identificare, A4 landscape).
 * Data from notification.ts; each page says it is a mock-up of the official
 * form (Ordinul 975/2026). Suggested ticks are drawn grey with "(propus)":
 * the beneficiary confirms them on the official form.
 */
import { Line, Page, Svg, Text, View } from "@react-pdf/renderer";
import type { ModuleConfig } from "@/features/design/store";
import { Axonometry } from "../drawings/axonometry";
import { FORM_MOCKUP_RO, fNot01, fNot07, panelF02, type FormBox, type FormDoc } from "../notification";
import { DRAFT_STAMP_RO } from "../titleBlock";
import type { PackageInputs } from "../types";
import { svgChildren } from "./svgToPdf";
import { DRAFT_RED, INK, MM, MUTED, s } from "./theme";
import { A4_H, A4_W, Watermark } from "./Watermark";

const GREY = "#777777";

function Box({ b }: { b: FormBox }) {
  const c = b.tick === "suggested" ? GREY : INK;
  const w = 3.2 * MM;
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-start", marginRight: 4 * MM, marginBottom: 1.6 }}>
      <View style={{ width: w, height: w, borderWidth: 0.7, borderColor: INK, marginRight: 1.2 * MM }}>
        {b.tick !== "no" && (
          <Svg width={w - 1.4} height={w - 1.4} viewBox="0 0 10 10">
            <Line x1={1.5} y1={1.5} x2={8.5} y2={8.5} stroke={c} strokeWidth={1.6} />
            <Line x1={8.5} y1={1.5} x2={1.5} y2={8.5} stroke={c} strokeWidth={1.6} />
          </Svg>
        )}
      </View>
      <Text style={{ fontSize: 8.5, flexShrink: 1, color: b.tick === "no" ? MUTED : INK }}>
        {b.label}{b.tick === "suggested" ? " (propus)" : ""}
      </Text>
    </View>
  );
}

function FormBody({ doc }: { doc: FormDoc }) {
  return (
    <View>
      {doc.sections.map((sec) => (
        <View key={sec.no} wrap={false} style={{ borderWidth: 0.6, borderColor: INK, marginBottom: 2 * MM }}>
          <Text style={{ fontSize: 9, fontWeight: 700, backgroundColor: "#EEEEEE", paddingHorizontal: 1.5 * MM, paddingVertical: 1 }}>{`${sec.no}. ${sec.title}`}</Text>
          <View style={{ paddingHorizontal: 1.5 * MM, paddingVertical: 1 * MM }}>
            {sec.rows?.map((r) => (
              <View key={r.label} style={{ flexDirection: "row", borderBottomWidth: 0.3, borderColor: "#BBB", paddingVertical: 1.2 }}>
                <Text style={{ width: 62 * MM, fontSize: 8, color: MUTED, paddingRight: 2 * MM }}>{r.label}</Text>
                <Text style={{ flex: 1, fontSize: 9 }}>{r.value}</Text>
              </View>
            ))}
            {sec.boxes && (
              <View style={{ flexDirection: sec.boxes.length > 3 ? "row" : "column", flexWrap: "wrap", marginTop: 1 }}>
                {sec.boxes.map((b) => <Box key={b.label} b={b} />)}
              </View>
            )}
            {sec.text?.map((t, i) => <Text key={i} style={{ fontSize: 8.5, lineHeight: 1.35, marginTop: 1 }}>{t}</Text>)}
            {sec.signers?.map((r) => (
              <View key={r} style={{ flexDirection: "row", borderBottomWidth: 0.3, borderColor: "#BBB", paddingVertical: 1.2, alignItems: "center" }}>
                <Text style={{ width: 62 * MM, fontSize: 8, color: MUTED, paddingRight: 2 * MM }}>{r}</Text>
                {["Nume", "Nr. TNA / atestat", "Semnătura"].map((h) => (
                  <View key={h} style={{ flex: 1, height: 6 * MM, borderWidth: 0.5, borderColor: INK, marginLeft: 1 * MM, paddingLeft: 1 }}>
                    <Text style={{ fontSize: 6, color: MUTED }}>{h}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

export function FormPage({ inp, doc }: { inp: PackageInputs; doc: FormDoc }) {
  return (
    <Page size="A4" style={[s.page, { fontSize: 9 }]}>
      <Text style={s.draftBar} fixed>{`${DRAFT_STAMP_RO} — machetă, nu formularul oficial`}</Text>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 8, color: MUTED }}>{`Cod formular: ${doc.code} · versiunea 1.0`}</Text>
          <Text style={{ fontSize: 15, fontWeight: 700, marginTop: 1 }}>{doc.title}</Text>
          <Text style={{ fontSize: 8.5, color: MUTED, marginTop: 1 }}>{doc.subtitle}</Text>
        </View>
        <View style={{ width: 62 * MM, borderWidth: 0.6, borderColor: INK, padding: 1.5 * MM }}>
          <Text style={{ fontSize: 7.5, color: MUTED }}>{doc.authorityNote}</Text>
        </View>
      </View>
      <Text style={{ fontSize: 7.5, color: DRAFT_RED, borderWidth: 0.6, borderColor: DRAFT_RED, padding: 1.2 * MM, marginVertical: 2 * MM }}>{FORM_MOCKUP_RO}</Text>
      <FormBody doc={doc} />
      <View style={s.footer} fixed>
        <Text>{`MCA SRL — ModulCA · ${inp.project.projectNo} · ${doc.code}`}</Text>
        <Text render={({ pageNumber, totalPages }) => `pagina ${pageNumber} / ${totalPages}`} />
      </View>
      <Watermark text={inp.watermark} width={A4_W} height={A4_H} />
    </Page>
  );
}

export const FNot01Page = ({ inp }: { inp: PackageInputs }) => <FormPage inp={inp} doc={fNot01(inp)} />;
export const FNot07Page = ({ inp }: { inp: PackageInputs }) => <FormPage inp={inp} doc={fNot07(inp)} />;

function PanelRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: "row", borderBottomWidth: 0.3, borderColor: "#BBB", paddingVertical: 1.1 }}>
      <Text style={{ width: 52 * MM, fontSize: 7.5, color: MUTED, paddingRight: 1.5 * MM }}>{label}</Text>
      <Text style={{ flex: 1, fontSize: 8.5 }}>{value}</Text>
    </View>
  );
}

/** F=02 — model of the site identification panel, A4 landscape (the real panel is ≥ 60 × 90 cm). */
export function PanelF02Page({ inp, modules }: { inp: PackageInputs; modules: ModuleConfig[] }) {
  const d = panelF02(inp);
  const W = A4_H, H = A4_W; // landscape
  return (
    <Page size={[W, H]} style={[s.page, { padding: 12 * MM, paddingBottom: 14 * MM }]}>
      <Text style={[s.draftBar, { left: 12 * MM, right: 12 * MM, top: 5 * MM }]} fixed>{`${DRAFT_STAMP_RO} — model F=02, machetă după formularul oficial (Ordinul 975/2026)`}</Text>
      <View style={{ borderWidth: 2, borderColor: INK, padding: 3 * MM, flexGrow: 1 }}>
        <Text style={{ fontSize: 8, color: MUTED }}>PANOU DE IDENTIFICARE A INVESTIȚIEI (F=02) · CATUC art. 298 alin. (5)</Text>
        <Text style={{ fontSize: 20, fontWeight: 700, marginTop: 1 * MM }}>{d.title}</Text>
        <View style={{ flexDirection: "row", marginTop: 2 * MM }}>
          <View style={{ width: 150 * MM, paddingRight: 3 * MM }}>
            {d.rows.map((r) => <PanelRow key={r.label} {...r} />)}
            <Text style={{ fontSize: 9, fontWeight: 700, marginTop: 2 * MM }}>Echipa de proiectare</Text>
            {d.team.map((r) => <PanelRow key={r.label} {...r} />)}
            <Text style={{ fontSize: 9, fontWeight: 700, marginTop: 2 * MM }}>Execuția</Text>
            {d.site.map((r) => <PanelRow key={r.label} {...r} />)}
          </View>
          <View style={{ flex: 1, alignItems: "center", borderWidth: 0.6, borderColor: "#999" }}>
            <Svg width={112 * MM} height={100 * MM} viewBox="0 0 112 100">
              {svgChildren(<Axonometry modules={modules} project={inp.project} view="se" x={0} y={0} w={112} h={100} />)}
            </Svg>
            <Text style={{ fontSize: 7.5, color: MUTED }}>Vedere de ansamblu (axonometrie din proiect)</Text>
          </View>
        </View>
        {d.notes.map((n) => <Text key={n} style={{ fontSize: 7.5, color: MUTED, marginTop: 1.5 * MM }}>{n}</Text>)}
      </View>
      <Watermark text={inp.watermark} width={W} height={H} />
    </Page>
  );
}
