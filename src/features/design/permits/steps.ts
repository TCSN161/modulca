/**
 * Generic permit tracker step list, shown only while the route is unknown.
 * Once the route is known the tracker shows `routeSteps/` (Chat 2 2.15, RO/EN/NL).
 * Texts follow 5.05 (CATUC art. 257, 264, 273, 309); 5.13 replaced the old-law
 * ISU / mediu / start notice / reception claims ("28 m", "10 days") with the
 * 2.15 AC wording (routeSteps/permit.ts).
 */

export interface PermitStep {
  id: string;
  label: string;
  labelRo: string;
  description: string;
  required: boolean;
}

export const PERMIT_STEPS: PermitStep[] = [
  {
    id: "cu",
    label: "Urban Planning Certificate",
    labelRo: "Certificat de Urbanism (CU)",
    description: "Obtained from local city hall (primărie). Valid 12–36 months, set by the issuer (CATUC art. 257). Defines building parameters, setbacks, max height, land use and which permit route applies.",
    required: true,
  },
  {
    id: "geo",
    label: "Geotechnical Study",
    labelRo: "Studiu Geotehnic",
    description: "Soil survey for foundation design. Required by structural engineer. Typically costs €500-1,500.",
    required: true,
  },
  {
    id: "topo",
    label: "Topographic Survey",
    labelRo: "Ridicare Topografică",
    description: "Land survey showing boundaries, elevation, and existing structures. Must be done by authorized surveyor (ANCPI).",
    required: true,
  },
  {
    id: "dtac",
    label: "Permit Project (PAC, formerly DTAC)",
    labelRo: "Proiect pentru autorizarea construirii (PAC, fost DTAC)",
    description: "Drawings package for the permit (CATUC art. 264, annex 2; simplified annex 3 for rural single-family homes), signed by a licensed architect. Architecture, structure, installations.",
    required: true,
  },
  {
    id: "avize",
    label: "Utility Approvals",
    labelRo: "Avize Utilități",
    description: "Approvals from water (ApaNova/local), electricity (Enel/E-Distributie), gas (Distrigaz), and telecom providers.",
    required: true,
  },
  {
    id: "isu",
    label: "Fire Safety Approval",
    labelRo: "Aviz ISU (Pompieri)",
    description: "Only if the urbanism certificate asks for it (CATUC art. 257 (3), 262 (1) g)). Do not assume a small annex is either exempt or bound.",
    required: false,
  },
  {
    id: "mediu",
    label: "Environmental Approval",
    labelRo: "Acord de Mediu",
    description: "Only if the urbanism certificate asked for an environmental assessment: the environment authority's opinion or act and, where applicable, the environmental agreement (CATUC art. 262 (1) f)).",
    required: false,
  },
  {
    id: "ac",
    label: "Building Permit",
    labelRo: "Autorizație de Construire (AC)",
    description: "The building permit issued by city hall within 30 days of a complete file (CATUC art. 273). Works must start within 3 years, which cannot be extended (art. 309). A single-storey house ≤ 150 m² in a rural intravilan may use the simpler notification route instead (art. 294–298).",
    required: true,
  },
  {
    id: "diriginte",
    label: "Site Supervisor",
    labelRo: "Diriginte de Șantier",
    description: "Licensed construction supervisor (diriginte de șantier) hired before work begins. Must be MDLPA-authorized.",
    required: true,
  },
  {
    id: "osb",
    label: "Start of Works Notice",
    labelRo: "Anunț Începere Lucrări",
    description: "Notify the issuing town hall and the ISC of the start date and put up the site panel by the start (CATUC art. 278, 279).",
    required: true,
  },
  {
    id: "receptie",
    label: "Final Inspection",
    labelRo: "Recepție la Terminare",
    description: "Mandatory completion handover, with a representative of the permit issuer; give notice that the works are finished beforehand (CATUC art. 280).",
    required: true,
  },
  {
    id: "intabulare",
    label: "Land Registry",
    labelRo: "Intabulare (ANCPI)",
    description: "Register the building in the national cadastre system (ANCPI/OCPI). Enables property sale, mortgage, and legal recognition.",
    required: true,
  },
];
