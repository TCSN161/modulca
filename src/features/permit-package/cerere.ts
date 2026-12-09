/**
 * Cerere de încadrare a lucrărilor într-un regim de autorizare (CATUC
 * art. 295 alin. 9) — for the screw-pile variant of P2: the law does not
 * define "foundation", so the client asks the town hall in writing. Such a
 * request is not a notification and is answered as a petition (art. 295 (9)).
 * Pure Romanian text; personal data the client did not give stay as blanks.
 */
import { roNum } from "./conformity";
import { ROOF_FORM_RO } from "./drawings/layers";
import type { PackageInputs } from "./types";

const dots = (v: string | undefined, n = 30) => (v && v.trim() ? v : "…".repeat(n / 2));

export interface CerereText {
  addressee: string;
  salutation: string;
  paragraphs: string[];
  attachments: string[];
  closing: string;
}

export function cerereArt295(inp: PackageInputs): CerereText {
  const { client, project } = inp;
  const locality = client.locality ? `Primăria ${client.locality}` : "Primăria …………………………";
  return {
    addressee: `Către: ${locality}${client.county ? `, județul ${client.county}` : ""}`,
    salutation: "Doamnă / Domnule Primar,",
    paragraphs: [
      `Subsemnatul(a) ${client.fullName}, CNP ${dots(client.cnp, 26)}, domiciliat(ă) în ${dots(client.domicile, 50)}, telefon ${dots(client.phone, 20)}, e-mail ${dots(client.email, 24)}, în calitate de proprietar al terenului situat în ${client.plotAddress}, nr. cadastral ${dots(client.cadastralNo, 16)}, înscris în cartea funciară nr. ${dots(client.landBookNo, 16)},`,
      "în temeiul art. 295 alin. (9) din Legea nr. 169/2026 privind Codul amenajării teritoriului, urbanismului și construcțiilor, vă rog să-mi comunicați în scris încadrarea în regimul de autorizare a următoarei lucrări:",
      `amplasarea unei anexe gospodărești (${project.useRo}) din ${project.moduleCount === 1 ? "un modul prefabricat" : `${project.moduleCount} module prefabricate`} din lemn, cu suprafața construită de ${roNum(project.builtAreaM2)} m², înălțimea maximă de ${roNum(project.totalHeightM)} m de la teren și ${ROOF_FORM_RO}, lângă locuința unifamilială existentă pe aceeași parcelă, în mediul rural. Construcția este provizorie și demontabilă (îmbinări mecanice).`,
      "Modulul se reazemă pe piloți metalici înșurubați (Ø76 mm, L ≈ 1,0–1,5 m), montați fără excavare și fără beton, care se scot prin deșurubare la demontare.",
      "Vă rog să precizați dacă, în aceste condiții, lucrarea se poate executa fără nicio formalitate, conform art. 299 alin. (2) lit. c) (anexă fără fundație), sau dacă este necesară notificarea ori autorizația de construire.",
      "Menționez că, potrivit art. 295 alin. (9), prezenta cerere nu constituie notificare și se soluționează ca petiție.",
      `Răspunsul îl doresc: [  ] la adresa de domiciliu   [  ] prin e-mail${client.email ? ` (${client.email})` : ""}.`,
    ],
    attachments: [
      "Memoriu tehnic simplificat și planșele anexei (plan, plan fundare, secțiune, fațade)",
      "Copie a actului de identitate",
      "Extras de carte funciară (opțional)",
    ],
    closing: "Data: ……………………                     Semnătura: ……………………………",
  };
}
