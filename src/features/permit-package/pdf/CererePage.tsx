/** Cerere de încadrare art. 295 (9) — A4 letter to the town hall (screw-pile variant). */
import { Text, View } from "@react-pdf/renderer";
import { cerereArt295 } from "../cerere";
import type { PackageInputs } from "../types";
import { s } from "./theme";
import { WrittenPage } from "./WrittenPages";

export function CererePage({ inp }: { inp: PackageInputs }) {
  const c = cerereArt295(inp);
  return (
    <WrittenPage inp={inp} title="Cerere de încadrare a lucrărilor (art. 295 alin. 9)">
      <Text style={[s.p, { fontWeight: 700, marginTop: 6 }]}>{c.addressee}</Text>
      <Text style={[s.p, { marginTop: 8 }]}>{c.salutation}</Text>
      {c.paragraphs.map((p, i) => <Text key={i} style={s.p}>{p}</Text>)}
      <Text style={s.h2}>Anexez:</Text>
      {c.attachments.map((a, i) => <Text key={i} style={s.p}>{`${i + 1}. ${a}`}</Text>)}
      <View style={{ marginTop: 16 }}><Text style={s.p}>{c.closing}</Text></View>
    </WrittenPage>
  );
}
