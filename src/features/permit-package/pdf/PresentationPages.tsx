/**
 * 5.27 (architect feedback A10, A11): cover with a 3D view of the project in
 * wood colours and a big title, an "Imagini" page (two axonometries + a
 * render when one is passed in), and the "Cost estimativ" page.
 */
import { Image, Page, Svg, Text, View } from "@react-pdf/renderer";
import type { ModuleConfig } from "@/features/design/store";
import { roNum } from "../conformity";
import { COST_NOTES_RO, costLines, eurRo } from "../cost";
import { Axonometry, type AxoView } from "../drawings/axonometry";
import { roDate } from "../projectData";
import { DRAFT_STAMP_RO, FIRM, PHASE_RO } from "../titleBlock";
import type { PackageInputs } from "../types";
import { svgChildren } from "./svgToPdf";
import { DRAFT_RED, INK, MM, MUTED, s } from "./theme";
import { A4_H, A4_W, Watermark } from "./Watermark";
import { WrittenPage } from "./WrittenPages";

const TEAL = "#1F4E4A";

function Axo({ inp, modules, view, wMm, hMm }: { inp: PackageInputs; modules: ModuleConfig[]; view: AxoView; wMm: number; hMm: number }) {
  return (
    <Svg width={wMm * MM} height={hMm * MM} viewBox={`0 0 ${wMm} ${hMm}`}>
      {svgChildren(<Axonometry modules={modules} project={inp.project} view={view} x={0} y={0} w={wMm} h={hMm} />)}
    </Svg>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: "row", paddingVertical: 2.2, borderBottomWidth: 0.4, borderColor: "#bbb" }}>
      <Text style={{ width: 42 * MM, fontSize: 9, color: MUTED }}>{label}</Text>
      <Text style={{ flex: 1, fontSize: 10 }}>{value}</Text>
    </View>
  );
}

/** A10: cover — big title, axonometry in wood colours, project data. */
export function CoverPage({ inp, modules }: { inp: PackageInputs; modules: ModuleConfig[] }) {
  const { project, client } = inp;
  return (
    <Page size="A4" style={[s.page, { paddingTop: 16 * MM }]}>
      <Text style={s.draftBar} fixed>{`${DRAFT_STAMP_RO} — nu este aviz juridic`}</Text>
      <Text style={{ fontSize: 9, color: TEAL, fontWeight: 700, letterSpacing: 1 }}>{FIRM.name.toUpperCase()}</Text>
      <Text style={{ fontSize: 30, fontWeight: 700, color: INK, marginTop: 10 * MM, lineHeight: 1.15 }}>{project.projectTitle}</Text>
      <Text style={{ fontSize: 12, color: MUTED, marginTop: 3 * MM }}>
        {`Anexă gospodărească fără formalități — CATUC art. 299 alin. (2) lit. c) · faza ${PHASE_RO[inp.level]}`}
      </Text>
      <View style={{ marginTop: 6 * MM, alignItems: "center" }}>
        <Axo inp={inp} modules={modules} view="se" wMm={172} hMm={118} />
        <Text style={{ fontSize: 8, color: MUTED, marginTop: 1 * MM }}>Vedere axonometrică dinspre sud-est (schematică, culori orientative)</Text>
      </View>
      <View style={{ marginTop: 6 * MM }}>
        <Field label="Beneficiar" value={client.fullName} />
        <Field label="Amplasament" value={client.plotAddress} />
        {client.cadastralNo ? <Field label="Nr. cadastral" value={client.cadastralNo} /> : null}
        <Field label="Proiect nr. · data" value={`${project.projectNo} · ${roDate(project.date)}`} />
        <Field label="Construcție" value={`${project.moduleCount === 1 ? "un modul" : `${project.moduleCount} module`} din lemn · ${roNum(project.builtAreaM2)} m² construiți · înălțime maximă ${roNum(project.totalHeightM)} m`} />
      </View>
      <Text style={{ fontSize: 8, color: DRAFT_RED, marginTop: 5 * MM }}>
        Ciornă generată automat; se verifică de un arhitect înainte de folosire. Nu este aviz juridic.
      </Text>
      <View style={s.footer} fixed>
        <Text>{`MCA SRL — ModulCA · ${project.projectNo}`}</Text>
        <Text render={({ pageNumber, totalPages }) => `pagina ${pageNumber} / ${totalPages}`} />
      </View>
      <Watermark text={inp.watermark} width={A4_W} height={A4_H} />
    </Page>
  );
}

/** A10: images — south-east and north-west axonometries, plus a render when the project has one. */
export function ImagesPage({ inp, modules }: { inp: PackageInputs; modules: ModuleConfig[] }) {
  return (
    <WrittenPage inp={inp} title="Imagini">
      <Text style={s.p}>
        Vederi schematice ale construcției, desenate din același proiect ca planșele (goluri, treaptă, jgheab). Culorile și texturile sunt
        orientative; finisajele reale se aleg cu constructorul.
      </Text>
      <View style={{ alignItems: "center", marginTop: 1 * MM }}>
        <Axo inp={inp} modules={modules} view="se" wMm={150} hMm={inp.renderImage ? 62 : 98} />
        <Text style={{ fontSize: 8, color: MUTED }}>Axonometrie dinspre sud-est (intrarea, treapta)</Text>
        <Axo inp={inp} modules={modules} view="nw" wMm={150} hMm={inp.renderImage ? 62 : 98} />
        <Text style={{ fontSize: 8, color: MUTED }}>Axonometrie dinspre nord-vest (jgheab și burlan)</Text>
      </View>
      {inp.renderImage ? (
        <View style={{ marginTop: 6 * MM, alignItems: "center" }} wrap={false}>
          {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image has no alt */}
          <Image src={inp.renderImage} style={{ width: 172 * MM, maxHeight: 115 * MM, objectFit: "contain" }} />
          <Text style={{ fontSize: 8, color: MUTED, marginTop: 1 * MM }}>Randare a proiectului (imagine generată cu AI, orientativă)</Text>
        </View>
      ) : (
        <Text style={[s.small, { marginTop: 6 * MM }]}>
          Randările fotorealiste și perspectivele din aplicație (pagina „Randare” a proiectului) se pot adăuga la acest pachet; ele nu fac
          parte din documentația legală.
        </Text>
      )}
    </WrittenPage>
  );
}

/** A11: estimated cost, clearly indicative. */
export function CostPage({ inp, modules }: { inp: PackageInputs; modules: ModuleConfig[] }) {
  const { lines, perM2 } = costLines(inp, modules);
  return (
    <WrittenPage inp={inp} title="Cost estimativ (orientativ)">
      <Text style={s.p}>{`Estimare pentru ${inp.project.projectTitle.toLowerCase()} (${roNum(inp.project.builtAreaM2)} m² construiți), din prețurile aplicației.`}</Text>
      <View style={{ marginTop: 3 * MM, borderTopWidth: 0.8, borderColor: INK }}>
        {lines.map((l, i) => (
          <View key={i} style={{ flexDirection: "row", paddingVertical: 3, borderBottomWidth: l.total ? 0.8 : 0.4, borderColor: l.total ? INK : "#999" }}>
            <Text style={{ flex: 1, fontSize: l.total ? 11 : 10, fontWeight: l.total ? 700 : 400 }}>{l.label}</Text>
            <Text style={{ width: 35 * MM, textAlign: "right", fontSize: l.total ? 11 : 10, fontWeight: l.total ? 700 : 400 }}>{eurRo(l.eur)}</Text>
          </View>
        ))}
      </View>
      <Text style={[s.small, { marginTop: 2 * MM }]}>{`≈ ${eurRo(perM2)} / m² construit`}</Text>
      <View style={{ marginTop: 5 * MM, borderWidth: 0.8, borderColor: DRAFT_RED, padding: 4 }}>
        <Text style={{ fontSize: 9.5, color: DRAFT_RED, fontWeight: 700, marginBottom: 2 }}>Orientativ — nu este ofertă</Text>
        {COST_NOTES_RO.map((n, i) => <Text key={i} style={{ fontSize: 9, lineHeight: 1.4, marginBottom: 2 }}>{n}</Text>)}
      </View>
    </WrittenPage>
  );
}
