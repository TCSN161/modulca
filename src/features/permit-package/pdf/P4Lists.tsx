/**
 * 5.32 — P4 list pages: the working list of avize / acorduri by location
 * (avize.ts) and the fee table (fees.ts: only the CATUC quotas are computed,
 * the rest "de completat"). A4, Romanian.
 */
import { Text, View } from "@react-pdf/renderer";
import { AVIZ_GROUP_RO, AVIZ_NEED_RO, AVIZE_NOTES_RO, avizeFor, type AvizGroup, type AvizNeed } from "../avize";
import { eur2Ro, FEE_NOTES_RO, feeTable } from "../fees";
import type { PackageInputs } from "../types";
import { StageIntro, stageTitle } from "./P4Pages";
import { DRAFT_RED, INK, MM, MUTED, s } from "./theme";
import { WrittenPage } from "./WrittenPages";

const NEED_COLOR: Record<AvizNeed, string> = { required: DRAFT_RED, likely: "#8A5A00", "if-cu": "#555555", no: "#1E6B3A" };
const GROUPS: AvizGroup[] = ["utilities", "authorities", "studies"];

/** Stage 2: avize / acorduri — what, who issues it, when, what the client brings, the need for THIS project. */
export function AvizePage({ inp }: { inp: PackageInputs }) {
  const rows = avizeFor(inp);
  return (
    <WrittenPage inp={inp} title={stageTitle(2)}>
      <StageIntro stage={2} />
      {GROUPS.map((g) => (
        <View key={g}>
          <Text style={s.h2} minPresenceAhead={60}>{AVIZ_GROUP_RO[g]}</Text>
          {rows.filter((r) => r.item.group === g).map(({ item, need, whyRo }) => (
            <View key={item.id} wrap={false} style={{ borderWidth: 0.5, borderColor: INK, marginBottom: 1.6 * MM, padding: 1.4 * MM }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                <Text style={{ flex: 1, fontSize: 9.5, fontWeight: 700, paddingRight: 2 * MM }}>{item.title.ro}</Text>
                <Text style={{ width: 40 * MM, fontSize: 8.5, fontWeight: 700, color: NEED_COLOR[need], textAlign: "right" }}>{AVIZ_NEED_RO[need]}</Text>
              </View>
              <Text style={{ fontSize: 7.5, color: MUTED, marginTop: 0.6 }}>{`Pentru acest proiect: ${whyRo}. Emitent: ${item.authorityRo}.`}</Text>
              <Text style={{ fontSize: 8.5, marginTop: 1 }}>{`Când: ${item.whenRo}`}</Text>
              <Text style={{ fontSize: 8.5, marginTop: 0.6 }}>{`Beneficiarul aduce: ${item.clientRo}`}</Text>
              <Text style={{ fontSize: 8, color: MUTED, marginTop: 0.6 }}>Nr. / data avizului: ……………………  [ ] cerut   [ ] obținut   [ ] nu se cere (CU)</Text>
            </View>
          ))}
        </View>
      ))}
      {AVIZE_NOTES_RO.map((n) => <Text key={n} style={[s.small, { marginTop: 2 }]}>{n}</Text>)}
    </WrittenPage>
  );
}

/** Fees and quotas. `worksValueEur`: indicative works value without VAT (app estimate), or undefined. */
export function FeesPage({ inp, worksValueEur }: { inp: PackageInputs; worksValueEur?: number }) {
  const rows = feeTable(worksValueEur);
  const cols = [42, 38, 28, 22]; // mm, + flex for "when"
  return (
    <WrittenPage inp={inp} title="Taxe și cote — certificat de urbanism, autorizație, ISC, timbrul de arhitectură">
      <Text style={s.p}>
        {worksValueEur
          ? `Valoarea orientativă a lucrărilor, fără TVA și fără proiectare: ${eur2Ro(worksValueEur)} (estimarea aplicației; valoarea declarată în F_A_01 o dă devizul general).`
          : "Valoarea lucrărilor fără TVA: ……………… lei (din devizul general)."}
      </Text>
      <View style={{ flexDirection: "row", borderBottomWidth: 0.8, borderColor: INK, paddingBottom: 2, marginTop: 4 }}>
        {["Taxa / cota", "Baza legală", "Cota", "Suma"].map((h, i) => <Text key={h} style={{ width: cols[i] * MM, fontSize: 7.5, color: MUTED }}>{h}</Text>)}
        <Text style={{ flex: 1, fontSize: 7.5, color: MUTED }}>Când și cui se plătește</Text>
      </View>
      {rows.map((r) => (
        <View key={r.name} wrap={false} style={{ flexDirection: "row", borderBottomWidth: 0.4, borderColor: "#999", paddingVertical: 2.5 }}>
          <Text style={{ width: cols[0] * MM, fontSize: 8.5, fontWeight: 700, paddingRight: 1.5 * MM }}>{r.name}</Text>
          <Text style={{ width: cols[1] * MM, fontSize: 7.5, paddingRight: 1.5 * MM }}>{r.basisRo}</Text>
          <Text style={{ width: cols[2] * MM, fontSize: 7.5, paddingRight: 1.5 * MM, color: r.rateRo === "de completat" ? DRAFT_RED : INK }}>{r.rateRo}</Text>
          <Text style={{ width: cols[3] * MM, fontSize: 8.5, color: r.amountEur === undefined ? DRAFT_RED : INK }}>{r.amountEur === undefined ? "de completat" : `≈ ${eur2Ro(r.amountEur)}`}</Text>
          <Text style={{ flex: 1, fontSize: 7.5 }}>{r.whenRo}</Text>
        </View>
      ))}
      <View style={{ marginTop: 6 }}>{FEE_NOTES_RO.map((n) => <Text key={n} style={[s.small, { marginTop: 2 }]}>{n}</Text>)}</View>
    </WrittenPage>
  );
}
