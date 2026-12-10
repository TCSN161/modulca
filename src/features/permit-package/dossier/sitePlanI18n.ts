/** 5.30 — labels of the site-plan part of the P2 dossier, RO + EN + NL. */
import type { LocalText } from "../types";

export const SITE_PLAN_UI = {
  title: { ro: "Plan de situație (opțional)", en: "Site plan (optional)", nl: "Situatieplan (optioneel)" },
  intro: {
    ro: "Cu aceste date desenăm planul de situație (planșa A-00) și verificăm distanțele. Fără ele, planul este indicativ și îl completați pe hârtie. Măsurați în metri, după planul cadastral.",
    en: "With this data we draw the site plan (sheet A-00) and check the distances. Without it the plan is indicative and you complete it on paper. Measure in metres, from the cadastral plan.",
    nl: "Met deze gegevens tekenen we het situatieplan (blad A-00) en controleren we de afstanden. Zonder deze gegevens is het plan indicatief en vult u het op papier aan. Meet in meter, volgens het kadastrale plan.",
  },
  axes: {
    ro: "Coordonate: x spre est, y spre nord, de la colțul de sud-vest al terenului. Pentru locuință și anexă se dă colțul lor de sud-vest.",
    en: "Coordinates: x to the east, y to the north, from the plot's south-west corner. For the house and the annex give their south-west corner.",
    nl: "Coördinaten: x naar het oosten, y naar het noorden, vanaf de zuidwestelijke hoek van het perceel. Voor de woning en het bijgebouw geeft u hun zuidwestelijke hoek.",
  },
  plot: { ro: "Terenul", en: "The plot", nl: "Het perceel" },
  rect: { ro: "Dreptunghi", en: "Rectangle", nl: "Rechthoek" },
  polygon: { ro: "Poligon (colțuri)", en: "Polygon (corners)", nl: "Veelhoek (hoeken)" },
  width: { ro: "Lățime est–vest (m)", en: "Width east–west (m)", nl: "Breedte oost–west (m)" },
  depth: { ro: "Adâncime nord–sud (m)", en: "Depth north–south (m)", nl: "Diepte noord–zuid (m)" },
  points: { ro: "Colțurile terenului: x y; x y; …", en: "Plot corners: x y; x y; …", nl: "Hoeken van het perceel: x y; x y; …" },
  pointsHint: {
    ro: "Exemplu: 0 0; 24 0; 25 50; -1 49 (cel puțin 3 colțuri, în ordine).",
    en: "Example: 0 0; 24 0; 25 50; -1 49 (at least 3 corners, in order).",
    nl: "Voorbeeld: 0 0; 24 0; 25 50; -1 49 (minstens 3 hoeken, op volgorde).",
  },
  street: { ro: "Latura spre stradă (acces)", en: "Street side (access)", nl: "Straatzijde (toegang)" },
  north: { ro: "Nord", en: "North", nl: "Noord" },
  south: { ro: "Sud", en: "South", nl: "Zuid" },
  east: { ro: "Est", en: "East", nl: "Oost" },
  west: { ro: "Vest", en: "West", nl: "West" },
  house: { ro: "Locuința existentă", en: "Existing house", nl: "Bestaande woning" },
  annex: { ro: "Anexa (colțul de sud-vest)", en: "Annex (south-west corner)", nl: "Bijgebouw (zuidwestelijke hoek)" },
  annexHint: {
    ro: "Planul cere cel puțin 2,00 m față de limitele de proprietate.",
    en: "The plan asks at least 2.00 m from the property limits.",
    nl: "Het plan vraagt minstens 2,00 m tot de perceelsgrenzen.",
  },
  x: { ro: "x (m)", en: "x (m)", nl: "x (m)" },
  y: { ro: "y (m)", en: "y (m)", nl: "y (m)" },
  w: { ro: "lățime (m)", en: "width (m)", nl: "breedte (m)" },
  d: { ro: "adâncime (m)", en: "depth (m)", nl: "diepte (m)" },
} satisfies Record<string, LocalText>;
