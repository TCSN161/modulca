/**
 * Written parts for building and handing over the annex (A4): instrucțiuni
 * de montaj, instrucțiuni de exploatare și întreținere, model proces-verbal
 * de recepție, cartea tehnică (cover + contents), ghid Registrul Național al
 * Construcțiilor. Text from exploatare.ts / receptie.ts.
 */
import { Text, View } from "@react-pdf/renderer";
import { roNum } from "../conformity";
import { exploatare, intretinere, montaj } from "../exploatare";
import { roDate } from "../projectData";
import { carteTehnica, CT_NOTES, CT_SOURCE_RO, ghidRnc, pvChecks, pvClosing, pvIntro } from "../receptie";
import { isDesignerSigned, isPermit } from "../levels";
import { FIRM, PHASE_RO } from "../titleBlock";
import type { PackageInputs } from "../types";
import { Sections } from "./MemoriuPages";
import { INK, MM, MUTED, s } from "./theme";
import { WrittenPage } from "./WrittenPages";

const line = { flexDirection: "row" as const, borderBottomWidth: 0.4, borderColor: "#999", paddingVertical: 2.5 };

export function MontajPages({ inp }: { inp: PackageInputs }) {
  return (
    <WrittenPage inp={inp} title="Instrucțiuni de montaj">
      <Sections sections={montaj(inp)} />
    </WrittenPage>
  );
}

export function ExploatarePages({ inp }: { inp: PackageInputs }) {
  const [use, ...rest] = exploatare(inp);
  return (
    <WrittenPage inp={inp} title="Instrucțiuni de exploatare și întreținere">
      <Sections sections={[use, rest[0]]} />
      {intretinere(inp).map((r) => (
        <View key={r.when} wrap={false} style={line}>
          <Text style={{ width: 42 * MM, fontSize: 9, fontWeight: 700, paddingRight: 2 * MM }}>{r.when}</Text>
          <Text style={{ flex: 1, fontSize: 9, lineHeight: 1.35 }}>{r.what}</Text>
        </View>
      ))}
      <Sections sections={rest.slice(1)} />
    </WrittenPage>
  );
}

function Sign({ who, wide = true }: { who: string; wide?: boolean }) {
  return (
    <View style={{ width: wide ? "46%" : "31%" }}>
      <Text style={{ fontSize: 9.5, fontWeight: 700 }}>{who}</Text>
      <Text style={{ fontSize: 9, marginTop: 4 }}>Nume, prenume: ……………………………………</Text>
      <Text style={{ fontSize: 9, marginTop: 6 }}>Semnătura: ………………………………………</Text>
    </View>
  );
}

export function PvReceptiePage({ inp }: { inp: PackageInputs }) {
  return (
    <WrittenPage inp={inp} title="Proces-verbal de recepție la terminarea lucrărilor (model)">
      <Text style={[s.p, { fontWeight: 700 }]}>Nr. ………… din ………………………… · Locul: ……………………………………</Text>
      {pvIntro(inp).map((p, i) => <Text key={i} style={s.p}>{p}</Text>)}
      <Text style={s.h2}>Constatări pe teren</Text>
      <View style={{ flexDirection: "row", borderBottomWidth: 0.8, borderColor: INK, paddingBottom: 2 }}>
        <Text style={{ width: 8 * MM, fontSize: 8, color: MUTED }}>Nr.</Text>
        <Text style={{ flex: 1, fontSize: 8, color: MUTED }}>Se verifică</Text>
        <Text style={{ width: 18 * MM, fontSize: 8, color: MUTED, textAlign: "center" }}>Da / Nu</Text>
        <Text style={{ width: 40 * MM, fontSize: 8, color: MUTED }}>Observații</Text>
      </View>
      {pvChecks(inp).map((c, i) => (
        <View key={i} wrap={false} style={line}>
          <Text style={{ width: 8 * MM, fontSize: 9 }}>{`${i + 1}.`}</Text>
          <Text style={{ flex: 1, fontSize: 9, paddingRight: 2 * MM }}>{c.text}</Text>
          <Text style={{ width: 18 * MM, fontSize: 9, textAlign: "center" }}>da / nu</Text>
          <Text style={{ width: 40 * MM, fontSize: 9 }}>……………………</Text>
        </View>
      ))}
      <View style={{ marginTop: 6 }}>{pvClosing(inp).map((p, i) => <Text key={i} style={[s.p, { textAlign: "left" }]}>{p}</Text>)}</View>
      <View wrap={false} style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 10 }}>
        <Sign who="Beneficiar" wide={!isDesignerSigned(inp.level)} />
        <Sign who="Constructor / executant" wide={!isDesignerSigned(inp.level)} />
        {isDesignerSigned(inp.level) && <Sign who={isPermit(inp.level) ? "Reprezentantul emitentului AC" : "Reprezentantul primăriei"} wide={false} />}
      </View>
    </WrittenPage>
  );
}

export function CarteTehnicaPages({ inp }: { inp: PackageInputs }) {
  const { client, project } = inp;
  return (
    <WrittenPage inp={inp} title="Cartea tehnică a construcției">
      <View style={{ borderWidth: 1, borderColor: INK, padding: 5 * MM, marginTop: 2, marginBottom: 6 }}>
        <Text style={{ fontSize: 18, fontWeight: 700, textAlign: "center" }}>CARTEA TEHNICĂ A CONSTRUCȚIEI</Text>
        <Text style={{ fontSize: 11, textAlign: "center", marginTop: 4 }}>{`${project.projectTitle}`}</Text>
        <View style={{ marginTop: 8 }}>
          {[
            `Construcția: ${project.useRo}, ${roNum(project.builtAreaM2)} m² construiți, înălțime maximă ${roNum(project.totalHeightM)} m, structură din lemn, demontabilă`,
            `Amplasament: ${client.plotAddress}${client.cadastralNo ? ` · nr. cadastral ${client.cadastralNo}` : ""}`,
            `Proprietar / beneficiar: ${client.fullName}`,
            `Documentația: ${FIRM.name} · proiect nr. ${project.projectNo} · faza ${PHASE_RO[inp.level]} · ${roDate(project.date)}`,
            "Constructor: …………………………………… · Data recepției: ……………………",
          ].map((t) => <Text key={t} style={{ fontSize: 9.5, marginTop: 2.5 }}>{t}</Text>)}
        </View>
      </View>
      <Text style={s.h2}>Cuprins</Text>
      {carteTehnica(inp).map((ch) => (
        <View key={ch.title} wrap={false}>
          <Text style={{ fontSize: 10, fontWeight: 700, marginTop: 6, marginBottom: 1 }}>{ch.title}</Text>
          {ch.items.map((it, i) => (
            <View key={i} style={[line, { paddingVertical: 1.2 }]}>
              <Text style={{ width: 8 * MM, fontSize: 9 }}>{`${i + 1}.`}</Text>
              <Text style={{ flex: 1, fontSize: 9 }}>{it.title}</Text>
              <Text style={{ width: 42 * MM, fontSize: 8, color: it.source === "pachet" ? INK : MUTED, textAlign: "right" }}>{CT_SOURCE_RO[it.source]}</Text>
            </View>
          ))}
        </View>
      ))}
      <View style={{ marginTop: 8 }}>{CT_NOTES.map((t, i) => <Text key={i} style={[s.small, { marginBottom: 3, color: INK }]}>{t}</Text>)}</View>
    </WrittenPage>
  );
}

export function GhidRncPage({ inp }: { inp: PackageInputs }) {
  return (
    <WrittenPage inp={inp} title="Ghid: înscrierea în Registrul Național al Construcțiilor">
      <Sections sections={ghidRnc(inp)} />
    </WrittenPage>
  );
}
