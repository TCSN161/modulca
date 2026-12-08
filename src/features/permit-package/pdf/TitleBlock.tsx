/**
 * Cartuș F_01 (react-pdf), placed bottom-right on every A3 sheet.
 * Fields come from titleBlockFields(); names / TNA / signatures stay blank
 * for the designers to fill by hand (or for P3 from the partner's data).
 */
import { Text, View } from "@react-pdf/renderer";
import type { TitleBlockFields } from "../titleBlock";
import { DRAFT_RED, INK, MM, MUTED, TB_H, TB_W } from "./theme";

const B = 0.6;

function Cell({ label, value, w, h, big, last }: { label: string; value: string; w: number; h: number; big?: boolean; last?: boolean }) {
  return (
    <View style={{ width: w * MM, height: h * MM, borderRightWidth: last ? 0 : B, borderColor: INK, paddingHorizontal: 1.5 * MM, paddingTop: 1 * MM }}>
      <Text style={{ fontSize: 5.5, color: MUTED }}>{label}</Text>
      <Text style={{ fontSize: big ? 9 : 7, fontWeight: big ? 700 : 400, marginTop: 0.6 * MM }}>{value || " "}</Text>
    </View>
  );
}

const rowStyle = { flexDirection: "row" as const, borderBottomWidth: B, borderColor: INK };

export function TitleBlock({ f }: { f: TitleBlockFields }) {
  const sigCols = [26, 44, 22, 33]; // role, name, TNA, signature (mm) = 125
  return (
    <View style={{ width: TB_W, height: TB_H, borderWidth: 1.2, borderColor: INK, backgroundColor: "#fff" }}>
      <View style={rowStyle}>
        <Cell w={60} h={12} label="Proiectant (firmă, nr. înregistrare)" value={[f.firm, f.firmRegNo].filter(Boolean).join(" · ")} />
        <Cell w={65} h={12} label="Beneficiar" value={f.beneficiary} />
        <Cell w={30} h={12} label="Proiect nr." value={f.projectNo} />
        <Cell w={30} h={12} label="Faza" value={f.phase} last />
      </View>
      <View style={rowStyle}>
        <Cell w={125} h={11} label="Titlul proiectului · amplasament" value={`${f.projectTitle} — ${f.address}`} />
        <Cell w={30} h={11} label="Scara" value={f.scale} />
        <Cell w={30} h={11} label="Data" value={f.date} last />
      </View>
      <View style={rowStyle}>
        <View style={{ width: 125 * MM, borderRightWidth: B, borderColor: INK }}>
          <View style={{ flexDirection: "row", borderBottomWidth: 0.4, borderColor: INK }}>
            {["Specificație", "Nume", "Nr. TNA", "Semnătura"].map((h, i) => (
              <View key={h} style={{ width: sigCols[i] * MM, paddingHorizontal: 1.5 * MM, paddingVertical: 0.6 * MM, borderRightWidth: i < 3 ? 0.4 : 0, borderColor: INK }}>
                <Text style={{ fontSize: 5.5, color: MUTED }}>{h}</Text>
              </View>
            ))}
          </View>
          {f.signatures.map((r) => (
            <View key={r.role} style={{ flexDirection: "row", borderBottomWidth: 0.4, borderColor: INK, height: 4.6 * MM }}>
              {[r.role, r.name, r.tna, ""].map((v, i) => (
                <View key={i} style={{ width: sigCols[i] * MM, paddingHorizontal: 1.5 * MM, paddingTop: 0.8 * MM, borderRightWidth: i < 3 ? 0.4 : 0, borderColor: INK }}>
                  <Text style={{ fontSize: 6.5 }}>{v || " "}</Text>
                </View>
              ))}
            </View>
          ))}
          <Text style={{ fontSize: 5.5, color: MUTED, paddingHorizontal: 1.5 * MM, paddingTop: 0.8 * MM }}>{f.signatureNote}</Text>
        </View>
        <View style={{ width: 60 * MM, paddingHorizontal: 1.5 * MM, paddingTop: 1 * MM }}>
          <Text style={{ fontSize: 5.5, color: MUTED }}>Verificator / expert · cerința · nr. referat</Text>
          <Text style={{ fontSize: 6.5, marginTop: 1 * MM }}>{[f.checker.name, f.checker.requirement, f.checker.reportRef].filter(Boolean).join(" · ") || " "}</Text>
          <Text style={{ fontSize: 5.5, color: MUTED, marginTop: 5 * MM }}>Format: {f.format}</Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", flexGrow: 1 }}>
        <Cell w={125} h={12} label="Titlul planșei" value={f.sheetTitle} big />
        <View style={{ width: 60 * MM, paddingHorizontal: 1.5 * MM, paddingTop: 1 * MM, flexDirection: "row", justifyContent: "space-between" }}>
          <View>
            <Text style={{ fontSize: 5.5, color: MUTED }}>Planșa nr.</Text>
            <Text style={{ fontSize: 12, fontWeight: 700, marginTop: 0.4 * MM }}>{f.sheetNo}</Text>
          </View>
          <View>
            <Text style={{ fontSize: 5.5, color: MUTED }}>Foaia</Text>
            <Text style={{ fontSize: 8, marginTop: 0.8 * MM }}>{f.sheetOf}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

/** Red draft line, printed above the title block and on every written page. */
export function DraftStamp({ text }: { text: string }) {
  return (
    <Text style={{ fontSize: 8, fontWeight: 700, color: DRAFT_RED, borderWidth: 1, borderColor: DRAFT_RED, paddingHorizontal: 2 * MM, paddingVertical: 1 * MM, alignSelf: "flex-end" }}>
      {text}
    </Text>
  );
}
