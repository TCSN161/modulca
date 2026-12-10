/**
 * Memoriu tehnic simplificat (text from memoriu.ts) and the art. 299
 * compliance sheet the client signs — A4 pages.
 */
import { Text, View } from "@react-pdf/renderer";
import { checkArt299, eligibility, ELIGIBILITY_RO, roNum, type ConformityItem, type Eligibility } from "../conformity";
import { memoriuP2, STATUS_RO, type TextSection } from "../memoriu";
import type { PackageInputs } from "../types";
import { DRAFT_RED, INK, MM, MUTED, s } from "./theme";
import { LowHeightWarning, WrittenPage } from "./WrittenPages";

export function Sections({ sections }: { sections: TextSection[] }) {
  return (
    <View>
      {sections.map((sec) => (
        <View key={sec.title} wrap>
          <Text style={s.h2} minPresenceAhead={40}>{sec.title}</Text>
          {sec.paragraphs.map((p, i) => <Text key={i} style={s.p}>{p}</Text>)}
          {sec.bullets?.map((b, i) => (
            <View key={i} style={{ flexDirection: "row", marginBottom: 2.5 }}>
              <Text style={{ width: 4 * MM, fontSize: 10 }}>•</Text>
              <Text style={{ flex: 1, fontSize: 10, lineHeight: 1.4 }}>{b}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

export function MemoriuPages({ inp }: { inp: PackageInputs }) {
  return (
    <WrittenPage inp={inp} title="Memoriu tehnic simplificat">
      <Sections sections={memoriuP2(inp)} />
    </WrittenPage>
  );
}

const STATUS_COLOR = { ok: "#1E6B3A", check: "#8A5A00", fail: DRAFT_RED };

function Box() {
  return <View style={{ width: 3.6 * MM, height: 3.6 * MM, borderWidth: 0.8, borderColor: INK }} />;
}

/** 5.31: the checklist table + verdict line, shared by the art. 299 (P2) and art. 294 (P3) sheets. */
export function CheckTable({ items, verdictRo, verdict }: { items: ConformityItem[]; verdictRo: string; verdict: Eligibility }) {
  return (
    <View>
      <View style={{ flexDirection: "row", borderBottomWidth: 0.8, borderColor: INK, paddingBottom: 2, marginTop: 6 }}>
        <Text style={{ width: 8 * MM, fontSize: 8, color: MUTED }}>Nr.</Text>
        <Text style={{ flex: 1, fontSize: 8, color: MUTED }}>Condiția legală · ce rezultă din proiect</Text>
        <Text style={{ width: 28 * MM, fontSize: 8, color: MUTED }}>Verificare automată</Text>
        <Text style={{ width: 20 * MM, fontSize: 8, color: MUTED, textAlign: "center" }}>Confirm (bifez)</Text>
      </View>
      {items.map((it, i) => (
        <View key={it.id} wrap={false} style={{ flexDirection: "row", borderBottomWidth: 0.4, borderColor: "#999", paddingVertical: 3, alignItems: "center" }}>
          <Text style={{ width: 8 * MM, fontSize: 9.5 }}>{`${i + 1}.`}</Text>
          <View style={{ flex: 1, paddingRight: 2 * MM }}>
            <Text style={{ fontSize: 9.5 }}>{it.text.ro}</Text>
            <Text style={{ fontSize: 8, color: MUTED, marginTop: 1 }}>{it.valueRo}</Text>
          </View>
          <Text style={{ width: 28 * MM, fontSize: 8.5, fontWeight: 700, color: STATUS_COLOR[it.status] }}>{STATUS_RO[it.status]}</Text>
          <View style={{ width: 20 * MM, alignItems: "center" }}><Box /></View>
        </View>
      ))}
      <Text style={[s.p, { marginTop: 8, fontWeight: 700, color: STATUS_COLOR[verdict === "eligible" ? "ok" : verdict === "conditional" ? "check" : "fail"] }]}>
        {`Rezultat: ${verdictRo}`}
      </Text>
    </View>
  );
}

/** Fișa de conformitate art. 299 — the client ticks, dates and signs. */
export function FisaPage({ inp }: { inp: PackageInputs }) {
  const items = checkArt299(inp);
  const verdict = eligibility(items);
  const { client, project } = inp;
  return (
    <WrittenPage inp={inp} title="Fișa de conformitate — CATUC art. 299 alin. (2) lit. c)">
      <Text style={s.p}>
        {`Anexă gospodărească fără formalități: ${project.useRo}, ${roNum(project.builtAreaM2)} m² construiți, înălțime maximă ${roNum(project.totalHeightM)} m, amplasament ${client.plotAddress}${client.cadastralNo ? `, nr. cadastral ${client.cadastralNo}` : ""}.`}
      </Text>
      <CheckTable items={items} verdict={verdict} verdictRo={ELIGIBILITY_RO[verdict]} />
      <LowHeightWarning inp={inp} />
      <Text style={s.h2}>Declarația beneficiarului</Text>
      <Text style={s.p}>
        {`Subsemnatul(a) ${client.fullName}, în calitate de beneficiar, declar pe propria răspundere că datele de mai sus sunt reale, că am verificat pe teren fiecare condiție bifată și că anexa se execută conform documentației. Am luat la cunoștință că, dacă oricare condiție nu este îndeplinită, lucrarea necesită notificare sau autorizație de construire și că răspund de respectarea condițiilor în solidar cu proiectanții și executanții (art. 299 alin. 4). Recepția la terminarea lucrărilor este obligatorie (art. 299 alin. 5).`}
      </Text>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 14 }}>
        <Text style={{ fontSize: 10 }}>Data: ……………………</Text>
        <Text style={{ fontSize: 10 }}>Semnătura beneficiarului: ……………………………</Text>
      </View>
    </WrittenPage>
  );
}
