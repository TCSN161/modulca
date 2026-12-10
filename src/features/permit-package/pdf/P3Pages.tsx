/**
 * 5.31 — written pages specific to package P3 (notification): the cover
 * (foaie de capăt) with the designers' list and EMPTY signature boxes
 * (architect with TNA + structural engineer, art. 295 (4)), the
 * memoriu-sinteză (memoriuP3.ts) and the fișa de încadrare art. 294.
 * Names, TNA numbers and stamps are never generated: the partner fills them.
 */
import { Page, Svg, Text, View } from "@react-pdf/renderer";
import type { ModuleConfig } from "@/features/design/store";
import { checkArt294, ELIGIBILITY_294_RO } from "../conformity294";
import { eligibility, roNum } from "../conformity";
import { Axonometry } from "../drawings/axonometry";
import { memoriuP3 } from "../memoriuP3";
import { roDate } from "../projectData";
import { DESIGNERS_LIST_P3, DRAFT_STAMP_RO, FIRM, PHASE_RO } from "../titleBlock";
import type { PackageInputs } from "../types";
import { CheckTable, Sections } from "./MemoriuPages";
import { svgChildren } from "./svgToPdf";
import { DRAFT_RED, INK, MM, MUTED, s } from "./theme";
import { A4_H, A4_W, Watermark } from "./Watermark";
import { LowHeightWarning, WrittenPage } from "./WrittenPages";

const TEAL = "#1F4E4A";

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: "row", paddingVertical: 1.8, borderBottomWidth: 0.4, borderColor: "#bbb" }}>
      <Text style={{ width: 40 * MM, fontSize: 8.5, color: MUTED }}>{label}</Text>
      <Text style={{ flex: 1, fontSize: 9.5 }}>{value}</Text>
    </View>
  );
}

type DesignerRow = { specialty: string; id: string };
const P3_DESIGNERS_NOTE = `Documentație întocmită cu ${FIRM.name} (fără calitate de proiectant semnatar). Proiectul se semnează de arhitectul cu drept de semnătură și de inginerul constructor (CATUC art. 295 alin. 4) după verificarea lor.`;

/** Designers' table: specialty, name, licence / attestation, signature and stamp — all blank (5.32: list and note per level). */
export function DesignersTable({ list = DESIGNERS_LIST_P3, note = P3_DESIGNERS_NOTE }: { list?: DesignerRow[]; note?: string }) {
  const cols = [62, 42, 30, 40]; // mm = 174
  const head = ["Specialitatea", "Nume și prenume", "Nr. TNA / atestat", "Semnătura și parafa"];
  return (
    <View style={{ borderWidth: 0.8, borderColor: INK, marginTop: 2 * MM }}>
      <View style={{ flexDirection: "row", backgroundColor: "#EEE", borderBottomWidth: 0.6, borderColor: INK }}>
        {head.map((h, i) => (
          <Text key={h} style={{ width: cols[i] * MM, fontSize: 7.5, color: MUTED, padding: 1.2 * MM, borderRightWidth: i < 3 ? 0.4 : 0, borderColor: INK }}>{h}</Text>
        ))}
      </View>
      {list.map((d) => (
        <View key={d.specialty} style={{ flexDirection: "row", borderBottomWidth: 0.4, borderColor: INK, height: (list.length > 4 ? 10 : 13) * MM }}>
          <Text style={{ width: cols[0] * MM, fontSize: 8, padding: 1.2 * MM, borderRightWidth: 0.4, borderColor: INK }}>{d.specialty}</Text>
          <View style={{ width: cols[1] * MM, borderRightWidth: 0.4, borderColor: INK }} />
          <Text style={{ width: cols[2] * MM, fontSize: 6.5, color: MUTED, padding: 1.2 * MM, borderRightWidth: 0.4, borderColor: INK }}>{d.id}</Text>
          <View style={{ width: cols[3] * MM }} />
        </View>
      ))}
      <Text style={{ fontSize: 7.5, color: MUTED, padding: 1.2 * MM }}>{note}</Text>
    </View>
  );
}

/** Foaie de capăt — P3 cover: title, axonometry, project data, designers' list (5.32: P4 passes its subtitle and list). */
export function P3CoverPage({ inp, modules, subtitle, designers, designersNote }: { inp: PackageInputs; modules: ModuleConfig[]; subtitle?: string; designers?: DesignerRow[]; designersNote?: string }) {
  const { project, client } = inp;
  return (
    <Page size="A4" style={[s.page, { paddingTop: 14 * MM }]}>
      <Text style={s.draftBar} fixed>{`${DRAFT_STAMP_RO} — nu este aviz juridic`}</Text>
      <Text style={{ fontSize: 9, color: TEAL, fontWeight: 700, letterSpacing: 1 }}>FOAIE DE CAPĂT</Text>
      <Text style={{ fontSize: 24, fontWeight: 700, color: INK, marginTop: 4 * MM, lineHeight: 1.15 }}>{project.projectTitle}</Text>
      <Text style={{ fontSize: 10.5, color: MUTED, marginTop: 2 * MM }}>
        {subtitle ?? `Proiect tehnic de execuție cu conținut simplificat — anexă gospodărească pe bază de notificare, CATUC art. 294 alin. (2) lit. a) pct. (i) · faza ${PHASE_RO[inp.level]}`}
      </Text>
      <View style={{ marginTop: 3 * MM, alignItems: "center" }}>
        <Svg width={140 * MM} height={72 * MM} viewBox="0 0 140 72">
          {svgChildren(<Axonometry modules={modules} project={project} view="se" x={0} y={0} w={140} h={72} />)}
        </Svg>
      </View>
      <View style={{ marginTop: 2 * MM }}>
        <Field label="Beneficiar" value={client.fullName} />
        <Field label="Amplasament" value={`${client.plotAddress}${client.cadastralNo ? `, nr. cad. ${client.cadastralNo}` : ""}`} />
        <Field label="Proiect nr. · data" value={`${project.projectNo} · ${roDate(project.date)}`} />
        <Field label="Construcție" value={`${project.useRo} · ${project.moduleCount === 1 ? "un modul" : `${project.moduleCount} module`} din lemn · Sc ${roNum(project.builtAreaM2)} m² · H max ${roNum(project.totalHeightM)} m`} />
      </View>
      <Text style={{ fontSize: 11, fontWeight: 700, marginTop: 4 * MM }}>Lista și semnăturile proiectanților</Text>
      <DesignersTable {...(designers ? { list: designers } : {})} {...(designersNote ? { note: designersNote } : {})} />
      <Text style={{ fontSize: 8, color: DRAFT_RED, marginTop: 3 * MM }}>
        Ciornă generată automat; nu se depune înainte de verificarea și semnarea de către proiectanți. Nu este aviz juridic.
      </Text>
      <View style={s.footer} fixed>
        <Text>{`MCA SRL — ModulCA · ${project.projectNo}`}</Text>
        <Text render={({ pageNumber, totalPages }) => `pagina ${pageNumber} / ${totalPages}`} />
      </View>
      <Watermark text={inp.watermark} width={A4_W} height={A4_H} />
    </Page>
  );
}

/** Signature boxes at the end of a written part signed by the designers. */
export function DesignerSignatures() {
  return (
    <View wrap={false} style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 * MM }}>
      {["Arhitect cu drept de semnătură (nume, nr. TNA)", "Inginer structurist (nume, atestat)"].map((t) => (
        <View key={t} style={{ width: "47%", borderWidth: 0.6, borderColor: INK, height: 22 * MM, padding: 1.5 * MM }}>
          <Text style={{ fontSize: 7.5, color: MUTED }}>{t}</Text>
          <Text style={{ fontSize: 7.5, color: MUTED, marginTop: 12 * MM }}>Semnătura și parafa</Text>
        </View>
      ))}
    </View>
  );
}

export function MemoriuSintezaPages({ inp }: { inp: PackageInputs }) {
  return (
    <WrittenPage inp={inp} title="Memoriu-sinteză arhitectură (după CATUC Anexa 3)">
      <Sections sections={memoriuP3(inp)} />
      <DesignerSignatures />
    </WrittenPage>
  );
}

/** Fișa de încadrare art. 294 — the architect confirms each point; the beneficiary signs the data. */
export function Fisa294Page({ inp }: { inp: PackageInputs }) {
  const items = checkArt294(inp);
  const verdict = eligibility(items);
  const { client, project } = inp;
  return (
    <WrittenPage inp={inp} title="Fișa de încadrare — CATUC art. 294 alin. (2) lit. a) pct. (i)">
      <Text style={s.p}>
        {`Anexă gospodărească pe bază de notificare: ${project.useRo}, ${roNum(project.builtAreaM2)} m² construiți, H max ${roNum(project.totalHeightM)} m, amplasament ${client.plotAddress}${client.cadastralNo ? `, nr. cadastral ${client.cadastralNo}` : ""}.`}
      </Text>
      <CheckTable items={items} verdict={verdict} verdictRo={ELIGIBILITY_294_RO[verdict]} />
      <LowHeightWarning inp={inp} />
      <Text style={s.p}>
        {`Beneficiarul ${client.fullName} declară că datele despre teren (intravilan, zonă metropolitană, zonă protejată, alte anexe) sunt reale. Arhitectul verifică încadrarea punct cu punct înainte de depunerea notificării (F-NOT_01).`}
      </Text>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 6 }}>
        <Text style={{ fontSize: 10 }}>Data: ……………………</Text>
        <Text style={{ fontSize: 10 }}>Semnătura beneficiarului: ……………………………</Text>
      </View>
      <DesignerSignatures />
    </WrittenPage>
  );
}
