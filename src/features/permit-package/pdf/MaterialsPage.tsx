/**
 * Listă de materiale with a column for the declaration of performance
 * (DoP, Reg. UE 305/2011) — A4 written page from materials.ts.
 */
import { Text, View } from "@react-pdf/renderer";
import type { ModuleConfig } from "@/features/design/store";
import { GROUP_RO, materialList, roQty, type MaterialGroup } from "../materials";
import { packageFeederM } from "../electrical";
import { INSULATION_LINE_RO } from "../drawings/layers";
import type { PackageInputs } from "../types";
import { INK, MM, MUTED, s } from "./theme";
import { WrittenPage } from "./WrittenPages";

const COLS = { no: 8 * MM, name: 52 * MM, spec: 44 * MM, unit: 10 * MM, qty: 13 * MM };

function Head() {
  const h = { fontSize: 7.5, color: MUTED };
  return (
    <View fixed style={{ flexDirection: "row", borderBottomWidth: 0.8, borderColor: INK, paddingBottom: 2, marginTop: 4 }}>
      <Text style={[h, { width: COLS.no }]}>Nr.</Text>
      <Text style={[h, { width: COLS.name }]}>Material</Text>
      <Text style={[h, { width: COLS.spec }]}>Specificație</Text>
      <Text style={[h, { width: COLS.unit }]}>UM</Text>
      <Text style={[h, { width: COLS.qty, textAlign: "right", paddingRight: 2 * MM }]}>Cant.</Text>
      <Text style={[h, { flex: 1 }]}>Declarație de performanță (standard · nr. DoP)</Text>
    </View>
  );
}

export function MaterialsPage({ inp, modules }: { inp: PackageInputs; modules: ModuleConfig[] }) {
  const lines = materialList(modules, inp.project, { feederM: packageFeederM(inp) });
  const groups = [...new Set(lines.map((l) => l.group))] as MaterialGroup[];
  let no = 0;
  return (
    <WrittenPage inp={inp} title="Listă de materiale și declarații de performanță">
      <Text style={s.p}>
        Cantități estimative calculate din proiect (pierderi neincluse), de verificat de constructor înainte de comandă. Fiecare
        material are marcaj CE și declarație de performanță (Reg. UE 305/2011); constructorul trece numărul declarației și o anexează
        în cartea tehnică (cap. B). Grosimile straturilor și reazemele sunt valori de ciornă, de confirmat de arhitect / inginer.
      </Text>
      <Text style={s.p}>{`${INSULATION_LINE_RO}.`}</Text>
      <Head />
      {groups.map((g) => (
        <View key={g}>
          <Text style={{ fontSize: 9, fontWeight: 700, marginTop: 5, marginBottom: 1 }} minPresenceAhead={14}>{GROUP_RO[g]}</Text>
          {lines.filter((l) => l.group === g).map((l) => {
            no += 1;
            return (
              <View key={`${g}-${no}`} wrap={false} style={{ flexDirection: "row", borderBottomWidth: 0.4, borderColor: "#999", paddingVertical: 2 }}>
                <Text style={{ width: COLS.no, fontSize: 8.5 }}>{`${no}.`}</Text>
                <Text style={{ width: COLS.name, fontSize: 8.5, paddingRight: 1.5 * MM }}>{l.nameRo}</Text>
                <Text style={{ width: COLS.spec, fontSize: 7.5, color: MUTED, paddingRight: 1.5 * MM }}>{l.spec}</Text>
                <Text style={{ width: COLS.unit, fontSize: 8.5 }}>{l.unit}</Text>
                <Text style={{ width: COLS.qty, fontSize: 8.5, textAlign: "right", paddingRight: 2 * MM }}>{roQty(l.quantity)}</Text>
                <Text style={{ flex: 1, fontSize: 7.5 }}>{`${l.dopStandard} · nr. ……………`}</Text>
              </View>
            );
          })}
        </View>
      ))}
    </WrittenPage>
  );
}
