/**
 * Permit tracker step list. Texts follow 5.05 (CATUC art. 257, 264, 273, 309);
 * ISU / mediu / start notice still follow the old law and wait for Chat 2
 * wording (PT-2, MCA-SPEC-PERMITTRACKER-v1 §6).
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
    description: "Fire safety review — required for buildings over 28m height or certain categories. Contact local ISU office.",
    required: false,
  },
  {
    id: "mediu",
    label: "Environmental Approval",
    labelRo: "Acord de Mediu",
    description: "Environmental impact assessment — required in protected areas or for buildings over certain size.",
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
    description: "Notify ISC (Inspectoratul de Stat în Construcții) minimum 10 days before starting construction.",
    required: true,
  },
  {
    id: "receptie",
    label: "Final Inspection",
    labelRo: "Recepție la Terminare",
    description: "Inspection by the building commission at completion. Required for occupancy permit and utility connections.",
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
