/**
 * 5.32 — written pages specific to package P4 (building permit): the D.T.A.C.
 * cover (foaie de capăt) with the designers and checkers, the stage dividers
 * (1 CU · 2 avize · 3 D.T.A.C. · 4 execuție), the borderou by stage, the CU
 * memoriu, the memoriu general (Anexa 2 pct. 1.4.2) and the specialty
 * reports as structured placeholders with empty signature boxes. Names,
 * TNA numbers and stamps are never generated.
 */
import { Text, View } from "@react-pdf/renderer";
import type { ModuleConfig } from "@/features/design/store";
import { specialtyReports } from "../memoriiSpecialitate";
import { memoriuCu, memoriuGeneralP4, permitReasonsRo } from "../memoriuP4";
import { DESIGNERS_LIST_P4, FIRM, PHASE_RO } from "../titleBlock";
import type { PackageInputs, SheetInfo } from "../types";
import { Sections } from "./MemoriuPages";
import { P3CoverPage } from "./P3Pages";
import { INK, MM, MUTED, s } from "./theme";
import { WrittenPage } from "./WrittenPages";

const TEAL = "#1F4E4A";

export function P4CoverPage({ inp, modules }: { inp: PackageInputs; modules: ModuleConfig[] }) {
  return (
    <P3CoverPage
      inp={inp}
      modules={modules}
      subtitle={`Proiect pentru autorizarea executării lucrărilor de construire — CATUC (Legea nr. 169/2026) art. 257 și Anexa 2 · faza ${PHASE_RO[inp.level]}`}
      designers={DESIGNERS_LIST_P4}
      designersNote={`Documentație întocmită cu ${FIRM.name} (fără calitate de proiectant semnatar). Se semnează de arhitectul cu drept de semnătură, de inginerii pe specialități și, unde cerințele o impun, de verificatorii atestați, după verificarea lor.`}
    />
  );
}

/** A signature box (role + "Semnătura și parafa"), empty. */
export function SignBox({ role, width = "47%" }: { role: string; width?: string }) {
  return (
    <View style={{ width, borderWidth: 0.6, borderColor: INK, height: 20 * MM, padding: 1.5 * MM }}>
      <Text style={{ fontSize: 7.5, color: MUTED }}>{role}</Text>
      <Text style={{ fontSize: 7.5, color: MUTED, marginTop: 10 * MM }}>Semnătura și parafa</Text>
    </View>
  );
}

const STAGES: Record<1 | 2 | 3 | 4, { title: string; steps: string[] }> = {
  1: {
    title: "ETAPA 1 — CERTIFICATUL DE URBANISM (CU)",
    steps: [
      "Beneficiarul depune la primărie cererea F_CU_04 (formularul oficial, precompletat după macheta din pachet), cu planul de încadrare (CU-1), planul de situație (CU-2), extrasul CF de cel mult 30 de zile, memoriul pentru CU și dovada taxei.",
      "Primăria emite CU în cel mult 15 zile lucrătoare (art. 257); CU spune regimul juridic, economic și tehnic al terenului și lista avizelor și acordurilor cerute.",
    ],
  },
  2: {
    title: "ETAPA 2 — AVIZE ȘI ACORDURI (DIN CU)",
    steps: [
      "Lista de lucru de mai jos arată, după amplasament și proiect, ce aviz este probabil și ce aduce beneficiarul. Lista finală este cea din CU.",
      "În paralel: ridicarea topografică în Stereo 70 vizată OCPI și studiul geotehnic verificat — sunt baza planșelor și a memoriului de structură.",
    ],
  },
  3: {
    title: "ETAPA 3 — D.T.A.C. ȘI CEREREA DE AUTORIZARE",
    steps: [
      "Proiectul pentru autorizarea executării lucrărilor de construire (CATUC Anexa 2): memoriul general, memoriile pe specialități, planșele cu cartuș și semnături.",
      "Beneficiarul depune F_A_01 cu D.T.A.C. semnat, CU, avizele, extrasul CF, dovada OAR, declarația F_A_03 și taxele. Autorizația se emite în 30 de zile de la dosarul complet (art. 273).",
    ],
  },
  4: {
    title: "ETAPA 4 — EXECUȚIA ȘI RECEPȚIA",
    steps: [
      "Înainte de începere: proiectul tehnic de execuție verificat, dirigintele de șantier dacă se cere, înștiințările F_A_08 (primărie) și F_A_09 (ISC) cu cotele plătite, panoul de identificare.",
      "La terminare: înștiințările F_A_10 și F_A_11, regularizarea taxei și a cotei ISC, recepția cu reprezentantul emitentului (art. 280), cartea tehnică, intabularea.",
    ],
  },
};

export type Stage = 1 | 2 | 3 | 4;
export const stageTitle = (stage: Stage) => STAGES[stage].title;

/** What happens in a stage (teal side bar). */
export function StageIntro({ stage }: { stage: Stage }) {
  return (
    <View style={{ borderLeftWidth: 3, borderColor: TEAL, paddingLeft: 3 * MM, marginTop: 2 * MM, marginBottom: 2 * MM }}>
      {STAGES[stage].steps.map((t) => <Text key={t} style={s.p}>{t}</Text>)}
    </View>
  );
}

/** Stage header page: stage title + what happens (then the stage's pieces follow). */
export function StagePage({ inp, stage }: { inp: PackageInputs; stage: Stage }) {
  return (
    <WrittenPage inp={inp} title={STAGES[stage].title}>
      <StageIntro stage={stage} />
      {stage === 1 && (
        <View style={{ marginTop: 4 * MM }}>
          <Text style={s.h2}>De ce autorizație de construire</Text>
          {permitReasonsRo(inp).map((r) => <Text key={r} style={s.p}>{`• ${r}`}</Text>)}
        </View>
      )}
    </WrittenPage>
  );
}

function Row({ no, title, note }: { no: string; title: string; note?: string }) {
  return (
    <View style={{ flexDirection: "row", borderBottomWidth: 0.4, borderColor: "#999", paddingVertical: 2 }}>
      <Text style={{ width: 16 * MM, fontSize: 9.5 }}>{no}</Text>
      <Text style={{ flex: 1, fontSize: 9.5 }}>{title}</Text>
      {note ? <Text style={{ width: 44 * MM, fontSize: 8.5, color: MUTED, textAlign: "right" }}>{note}</Text> : null}
    </View>
  );
}

/** Borderou by stage: what is in this PDF, in order. */
export function P4BorderouPage({ inp, cuSheets, sheets }: { inp: PackageInputs; cuSheets: SheetInfo[]; sheets: SheetInfo[] }) {
  const design = "semnează proiectanții";
  const client = "semnează beneficiarul";
  return (
    <WrittenPage inp={inp} title="Borderou">
      <Text style={s.p}>{`Beneficiar: ${inp.client.fullName}. Amplasament: ${inp.client.plotAddress}.`}</Text>
      <Text style={s.h2}>Etapa 1 — Certificatul de urbanism</Text>
      <Row no="F1." title="F_CU_04 — Cerere pentru certificatul de urbanism (machetă precompletată)" note={client} />
      <Row no="1." title="Memoriu pentru certificatul de urbanism" note={design} />
      {cuSheets.map((sh) => <Row key={sh.number} no={sh.number} title={sh.titleRo} note={`scara ${sh.scale}`} />)}
      <Text style={s.h2}>Etapa 2 — Avize și acorduri</Text>
      <Row no="2." title="Lista de lucru a avizelor și acordurilor, după amplasament" />
      <Text style={s.h2}>Etapa 3 — D.T.A.C. (CATUC Anexa 2)</Text>
      <Row no="3." title="Foaie de capăt și lista proiectanților (pagina 1)" note={design} />
      <Row no="F2." title="F_A_01 — Cerere pentru autorizația de construire (machetă)" note={client} />
      <Row no="F3." title="F_A_03 — Declarație pe propria răspundere (machetă)" note={client} />
      <Row no="4." title="Taxe și cote (CU, AC, ISC, timbrul de arhitectură)" />
      <Row no="5." title="Imagini (axonometrii, randare) — inserția în sit" />
      <Row no="6." title="Memoriu tehnic general — arhitectură (Anexa 2 pct. 1.4.2 a–k)" note={design} />
      <Row no="7." title="Memorii pe specialități: structură, instalații electrice, sanitare / termice" note="completează inginerii" />
      <Row no="8." title="Listă de materiale și declarații de performanță" />
      {sheets.map((sh) => <Row key={sh.number} no={sh.number} title={sh.titleRo} note={`scara ${sh.scale}`} />)}
      <Text style={s.h2}>Etapa 4 — Execuție și recepție (modele)</Text>
      <Row no="F4." title="F_A_08 / F_A_09 — Înștiințări privind începerea lucrărilor" note={client} />
      <Row no="9." title="Instrucțiuni de montaj, exploatare și întreținere" />
      <Row no="F5." title="F_A_10 / F_A_11 — Înștiințări privind terminarea lucrărilor" note={client} />
      <Row no="10." title="Model proces-verbal de recepție · cartea tehnică · ghid RNC" />
      <Text style={s.h2}>Se adaugă de beneficiar / proiectanți (nu sunt în acest PDF)</Text>
      {[
        "Certificatul de urbanism emis și avizele cerute prin el",
        "Ridicarea topografică în Stereo 70 vizată OCPI; documentația geotehnică verificată",
        "Extras CF și plan cadastral (cel mult 30 de zile); dovada OAR; dovezile de plată",
        "Referatele verificatorilor atestați (după caz); proiectul tehnic de execuție",
      ].map((t) => <Row key={t} no="—" title={t} />)}
      <Text style={[s.small, { marginTop: 8, color: INK }]}>
        Proiect pentru autorizarea executării lucrărilor de construire, CATUC (Legea 169/2026) art. 257 și Anexa 2. Se depune numai după semnarea de către arhitectul cu drept de semnătură, inginerii pe specialități și verificatori (unde e cazul).
      </Text>
    </WrittenPage>
  );
}

export function CuMemoriuPage({ inp }: { inp: PackageInputs }) {
  return (
    <WrittenPage inp={inp} title="Memoriu pentru certificatul de urbanism — descrierea succintă a investiției">
      <Sections sections={memoriuCu(inp)} />
      <View wrap={false} style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 * MM }}>
        <SignBox role="Arhitect cu drept de semnătură (nume, nr. TNA)" />
        <SignBox role="Beneficiar" />
      </View>
    </WrittenPage>
  );
}

export function MemoriuGeneralPages({ inp }: { inp: PackageInputs }) {
  return (
    <WrittenPage inp={inp} title="Memoriu tehnic general — arhitectură (D.T.A.C., CATUC Anexa 2 pct. 1.4.2)">
      <Sections sections={memoriuGeneralP4(inp)} />
      <View wrap={false} style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 * MM }}>
        <SignBox role="Șef de proiect — arhitect cu drept de semnătură (nume, nr. TNA)" />
        <SignBox role="Verificator atestat (după caz): nume, cerința, nr. referat" />
      </View>
    </WrittenPage>
  );
}

/** Specialty reports: known text, then a table of fields the engineer fills in, then the signature boxes. */
export function SpecialtyPages({ inp }: { inp: PackageInputs }) {
  return (
    <>
      {specialtyReports(inp).map((r) => (
        <WrittenPage key={r.id} inp={inp} title={r.title}>
          <Text style={[s.small, { marginBottom: 4 }]}>{`Se completează, se verifică și se semnează de: ${r.signerRo}. Schelet structurat: valorile „………” nu sunt calculate de aplicație.`}</Text>
          <Sections sections={r.sections} />
          {r.fields.length > 0 && (
            <View style={{ marginTop: 4 * MM, borderWidth: 0.6, borderColor: INK }}>
              {r.fields.map((f) => (
                <View key={f.label} wrap={false} style={{ flexDirection: "row", borderBottomWidth: 0.4, borderColor: "#999", minHeight: 7 * MM, alignItems: "center" }}>
                  <Text style={{ width: 80 * MM, fontSize: 8.5, padding: 1.2 * MM }}>{f.label}</Text>
                  <Text style={{ width: 50 * MM, fontSize: 7.5, color: MUTED, padding: 1.2 * MM }}>{f.hint}</Text>
                  <Text style={{ flex: 1, fontSize: 9, padding: 1.2 * MM }}>…………………</Text>
                </View>
              ))}
            </View>
          )}
          <View wrap={false} style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 * MM }}>
            <SignBox role="Proiectant de specialitate (nume, atestat)" />
            <SignBox role="Verificator atestat (după caz): nume, cerința, nr. referat" />
          </View>
        </WrittenPage>
      ))}
    </>
  );
}
