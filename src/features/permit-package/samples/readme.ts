/**
 * 5.25 — README.md of docs/research/permit-package/samples-5.25/, generated
 * from the same catalog as the PDFs so the two never disagree.
 */
import { documentsFor } from "../documents";
import { ordered } from "./SkeletonPages";
import { STATUS_RO, type ItemStatus, type SampleLevel } from "./types";

const ROWS: ItemStatus[] = ["exista", "partial", "de-construit", "extern", "de-definit"];

function table(rows: [string, string[]][]): string {
  const body = rows.filter(([, v]) => v.length).map(([k, v]) => `| ${k} | ${v.join(" · ")} |`);
  return ["| Stare | Piese |", "|---|---|", ...body].join("\n");
}

export function samplesReadme(levels: SampleLevel[], p2File: string): string {
  const p2 = documentsFor("P2", "pads");
  const p2Table = table([
    [STATUS_RO.exista, p2.filter((d) => d.status === "ready").map((d) => d.title.ro).concat("planșele A-01 … A-06")],
    [STATUS_RO["de-construit"], p2.filter((d) => d.status === "planned").map((d) => d.title.ro)],
  ]);
  const levelBlocks = levels.map((l) => {
    const items = ordered(l.items);
    const rows = ROWS.map((st): [string, string[]] => [STATUS_RO[st], items.filter((i) => i.status === st).map((i) => `${i.code} ${i.title}`)]);
    return [`### ${l.title}`, "", `\`${l.fileName}\` · ${l.route}`, "", table(rows)].join("\n");
  });
  return [
    "# Eșantioane de pachete P0–P5 (sesiunea 5.25, 9 dec 2026)",
    "",
    "Câte un PDF pe nivel, ca să vedem **structura** înainte să construim ce lipsește. Ciornă, nu aviz juridic, necitit de arhitect.",
    "Date fictive (același client și teren ca `sample.ts`). Fișierele se regenerează cu:",
    "",
    "```",
    "SAMPLES_OUT=docs/research/permit-package/samples-5.25 npx vitest run src/features/permit-package/samples",
    "```",
    "",
    "- **P2 — documentul real** (`" + p2File + "`), exact cum îl primește clientul azi (fără filigran de previzualizare). P1 (terasă / pergolă) folosește același strat de piese; aplicația nu are încă proiectare de terasă, deci nu are PDF separat.",
    "- **P0, P3, P3-Casă, P4, P5 — schelete**, fiecare pagină marcată „EXEMPLU – structură, nu document valabil”: copertă (traseu, condiții, semnături, întrebări ❓), borderou cu **toate** piesele, apoi câte o pagină pe piesă (ce conține, sursa datelor A / B / C, cine semnează, stare). Unde piesa există azi, urmează conținutul real (planșele cu cartușul nivelului; piesele scrise așa cum sunt făcute pentru P2).",
    "",
    "Surse: `docs/MCA-DOC-PACHETE-CONTINUT-P0-P4-2026-12-08.md`, `docs/MCA-DOC-NIVELURI-AUTORIZARE-ANEXA-2026-12-07.md`, `docs/MCA-DOC-SISTEM-MODUL-DECIZII-2026-12-09.md`. P5 nu e definit acolo: marcat „de definit”.",
    "",
    "## Ce există și ce e de construit, pe nivel",
    "",
    "### P2 — Fără formalități (art. 299 (2) c)), real",
    "",
    p2Table,
    "",
    ...levelBlocks.flatMap((b) => [b, ""]),
  ].join("\n");
}
