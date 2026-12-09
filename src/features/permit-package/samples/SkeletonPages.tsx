/**
 * 5.25 — A4 pages of a skeleton PDF: cover, borderou (every item), one mock
 * page per item. Every page carries "EXEMPLU – structură, nu document valabil"
 * (top bar + diagonal watermark).
 */
import type { ReactNode } from "react";
import { Page, Text, View } from "@react-pdf/renderer";
import { roDate } from "../projectData";
import { DRAFT_RED, INK, MM, MUTED, s } from "../pdf/theme";
import { A4_H, A4_W, Watermark } from "../pdf/Watermark";
import type { PackageInputs } from "../types";
import { EXAMPLE_MARK_RO, GROUP_ORDER, STATUS_COLOR, STATUS_RO, type ItemStatus, type SampleItem, type SampleLevel } from "./types";

export function SkeletonPage({ level, inp, children }: { level: SampleLevel; inp: PackageInputs; children: ReactNode }) {
  return (
    <Page size="A4" style={s.page}>
      <Text style={s.draftBar} fixed>{EXAMPLE_MARK_RO}</Text>
      {children}
      <View style={s.footer} fixed>
        <Text>{`MCA SRL — ModulCA · ${level.title.split(" — ")[0]} · schelet 5.25 · ${inp.project.projectNo}`}</Text>
        <Text render={({ pageNumber, totalPages }) => `pagina ${pageNumber} / ${totalPages}`} />
      </View>
      <Watermark text={EXAMPLE_MARK_RO} width={A4_W} height={A4_H} />
    </Page>
  );
}

function Badge({ status }: { status: ItemStatus }) {
  return (
    <Text style={{ fontSize: 8, color: "#fff", backgroundColor: STATUS_COLOR[status], paddingHorizontal: 3, paddingVertical: 1 }}>
      {STATUS_RO[status]}
    </Text>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: "row", marginBottom: 3 }}>
      <Text style={{ width: 38 * MM, fontSize: 9.5, fontWeight: 700 }}>{label}</Text>
      <Text style={{ flex: 1, fontSize: 9.5, lineHeight: 1.35 }}>{value}</Text>
    </View>
  );
}

export const countBy = (items: SampleItem[]) =>
  items.reduce<Partial<Record<ItemStatus, number>>>((acc, i) => ({ ...acc, [i.status]: (acc[i.status] ?? 0) + 1 }), {});

export function CoverPage({ level, inp }: { level: SampleLevel; inp: PackageInputs }) {
  const counts = countBy(level.items);
  return (
    <SkeletonPage level={level} inp={inp}>
      <Text style={[s.small, { marginTop: 20 * MM }]}>ModulCA · pachet de documentație · eșantion de structură (sesiunea 5.25)</Text>
      <Text style={{ fontSize: 22, fontWeight: 700, marginVertical: 6 }}>{level.title}</Text>
      <View style={{ borderWidth: 1, borderColor: DRAFT_RED, padding: 6, marginVertical: 8 }}>
        <Text style={{ fontSize: 11, fontWeight: 700, color: DRAFT_RED }}>{EXAMPLE_MARK_RO}</Text>
        <Text style={{ fontSize: 9, color: DRAFT_RED, marginTop: 2 }}>
          Arată ce piese va avea pachetul, de unde vin datele și ce există azi. Ciornă, nu aviz juridic, necitit de arhitect.
        </Text>
      </View>
      <Field label="Traseu legal" value={level.route} />
      <Field label="Când se aplică" value={level.when} />
      <Field label="Depunere" value={level.filing} />
      <Field label="Semnături" value={level.signatures} />
      {level.after ? <Field label="După depunere" value={level.after} /> : null}
      <Field label="Exemplu de date" value={`${inp.project.projectTitle} · beneficiar fictiv: ${inp.client.fullName} · ${inp.client.plotAddress} · ${roDate(inp.project.date)}`} />
      <Text style={s.h2}>Stare piese ({level.items.length})</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
        {(Object.keys(STATUS_RO) as ItemStatus[]).filter((k) => counts[k]).map((k) => (
          <View key={k} style={{ flexDirection: "row", alignItems: "center", gap: 3, marginRight: 6 }}>
            <Badge status={k} /><Text style={{ fontSize: 9.5, fontWeight: 700 }}>{`× ${counts[k]}`}</Text>
          </View>
        ))}
      </View>
      <Text style={s.h2}>Întrebări deschise (?)</Text>
      {level.open.map((q, i) => <Text key={i} style={[s.p, { marginBottom: 2 }]}>{`${i + 1}. ${q}`}</Text>)}
      <Text style={[s.small, { marginTop: 10, color: INK }]}>
        Surse: MCA-DOC-PACHETE-CONTINUT-P0-P4 (8 dec 2026), MCA-DOC-NIVELURI-AUTORIZARE-ANEXA (7 dec 2026), MCA-DOC-SISTEM-MODUL-DECIZII (9 dec 2026); CATUC Legea 169/2026; Ordinul 975/2026.
        Date de proiect: A = dosarul clientului · B = datele locului · C = proiectul din aplicație.
      </Text>
    </SkeletonPage>
  );
}

/** Items in borderou order (by group, then as listed). */
export const ordered = (items: SampleItem[]) => GROUP_ORDER.flatMap((g) => items.filter((i) => i.group === g));

export function BorderouSkeletonPage({ level, inp }: { level: SampleLevel; inp: PackageInputs }) {
  const items = ordered(level.items);
  return (
    <SkeletonPage level={level} inp={inp}>
      <Text style={s.h1}>Borderou — toate piesele nivelului</Text>
      <Text style={[s.small, { marginBottom: 4 }]}>Fiecare piesă are mai jos o pagină de exemplu; unde piesa există azi, urmează și conținutul real.</Text>
      {GROUP_ORDER.filter((g) => items.some((i) => i.group === g)).map((g) => (
        <View key={g}>
          <Text style={[s.h2, { marginTop: 6 }]}>{g}</Text>
          {items.filter((i) => i.group === g).map((i) => (
            <View key={i.code + i.title} wrap={false} style={{ flexDirection: "row", borderBottomWidth: 0.4, borderColor: "#999", paddingVertical: 2 }}>
              <Text style={{ width: 13 * MM, fontSize: 8.5, fontWeight: 700 }}>{i.code}</Text>
              <Text style={{ flexGrow: 1, flexShrink: 1, fontSize: 8.5 }}>{i.title}</Text>
              <Text style={{ width: 42 * MM, fontSize: 7.5, color: MUTED }}>{i.signer}</Text>
              <Text style={{ width: 30 * MM, fontSize: 7.5, color: STATUS_COLOR[i.status], fontWeight: 700, textAlign: "right" }}>{STATUS_RO[i.status]}</Text>
            </View>
          ))}
        </View>
      ))}
    </SkeletonPage>
  );
}

export function ItemPage({ level, inp, item, realPages }: { level: SampleLevel; inp: PackageInputs; item: SampleItem; realPages: number }) {
  return (
    <SkeletonPage level={level} inp={inp}>
      <Text style={s.small}>{`${level.title.split(" — ")[0]} · ${item.group}`}</Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginVertical: 4 }}>
        <Text style={{ fontSize: 15, fontWeight: 700, flexShrink: 1 }}>{`${item.code}  ${item.title}`}</Text>
      </View>
      <View style={{ flexDirection: "row", marginBottom: 8 }}><Badge status={item.status} /></View>
      {item.legal ? <Field label="Temei" value={item.legal} /> : null}
      <Field label="Semnează" value={item.signer} />
      <Field label="Sursa datelor" value={item.source} />
      <Text style={s.h2}>Ce va conține</Text>
      {item.contains.map((c, i) => <Text key={i} style={[s.p, { marginBottom: 2 }]}>{`•  ${c}`}</Text>)}
      {realPages > 0 ? (
        <View style={{ borderWidth: 0.8, borderColor: STATUS_COLOR.exista, padding: 5, marginTop: 10 }}>
          <Text style={{ fontSize: 9.5, color: STATUS_COLOR.exista, fontWeight: 700 }}>
            {`Urmează conținutul real generat azi (${realPages === 1 ? "o planșă / o piesă" : `${realPages} piese`})${item.status === "partial" ? " — făcut pentru P2, de adaptat la acest nivel" : ""}.`}
          </Text>
        </View>
      ) : (
        <View style={{ borderWidth: 0.8, borderColor: "#999", borderStyle: "dashed", height: 70 * MM, marginTop: 10, justifyContent: "center" }}>
          <Text style={{ fontSize: 11, color: MUTED, textAlign: "center" }}>
            {item.status === "extern" ? "Document adus de client sau emis de instituție — se atașează aici." :
              item.status === "nu-se-aplica" ? "Listat doar pentru completitudine." :
              item.status === "de-definit" ? "Conținut de definit (2027)." : "Șablon de construit — aici va fi documentul generat."}
          </Text>
        </View>
      )}
    </SkeletonPage>
  );
}
