/** Texts of the installations sheet, RO / EN / NL (28 Dec 2026). No loads or flows: the installations designer sizes them. */
import type { LocalText } from "../../../rules/types";

const T = (ro: string, en: string, nl: string): LocalText => ({ ro, en, nl });

export const MEP_TEXT = {
  legend: T("LEGENDĂ", "LEGEND", "LEGENDA"),
  electrical: T("ELECTRICE", "ELECTRICAL", "ELEKTRA"),
  outlet: T("Priză 230 V", "Socket 230 V", "Stopcontact 230 V"),
  switch: T("Întrerupător", "Wall switch", "Schakelaar"),
  light: T("Corp de iluminat", "Ceiling light", "Lichtpunt"),
  conduit: T("Traseu electric", "Electrical run", "Elektraleiding"),
  plumbing: T("SANITARE", "PLUMBING", "SANITAIR"),
  cold: T("Apă rece", "Cold water", "Koud water"),
  hot: T("Apă caldă", "Hot water", "Warm water"),
  drain: T("Canalizare", "Waste pipe", "Afvoer"),
  fixture: T("Obiect sanitar", "Sanitary fixture", "Sanitair toestel"),
  air: T("AER", "AIR", "LUCHT"),
  supply: T("Introducere aer", "Air supply", "Luchttoevoer"),
  extract: T("Evacuare aer", "Air extract", "Luchtafvoer"),
  thermostat: T("Termostat", "Thermostat", "Thermostaat"),
  summary: T("CANTITĂȚI", "QUANTITIES", "AANTALLEN"),
  item: T("ELEMENT", "ITEM", "ONDERDEEL"),
  count: T("BUCĂȚI", "QTY", "AANTAL"),
  bath: T("CADĂ", "BATH", "BAD"),
  shower: T("DUȘ", "SHOWER", "DOUCHE"),
  inside: T("Interior", "Interior", "Binnen"),
  notePlaces: T(
    "1. Schemă orientativă: pozițiile nu urmează mobila pe care ai ales-o.",
    "1. Orientative scheme: the positions do not follow the furniture you chose.",
    "1. Indicatief schema: de posities volgen niet de gekozen meubels."),
  noteSizes: T(
    "2. Puterile, debitele și secțiunile le stabilește proiectantul de instalații.",
    "2. Loads, flows and pipe or cable sizes are set by the installations designer.",
    "2. Vermogens, debieten en doorsneden bepaalt de installatieontwerper."),
  noteCavity: T(
    "3. Traseele merg prin golul de instalații al peretelui, pe partea interioară.",
    "3. Pipes and cables run in the service cavity on the inner side of the wall.",
    "3. Leidingen lopen in de installatiezone aan de binnenzijde van de wand."),
} satisfies Record<string, LocalText>;
