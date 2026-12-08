/**
 * permit-package (5.21): P0–P4 documentation packages. Data + pure text
 * templates here; PDFs in ./pdf (react-pdf, call registerPdfFonts first);
 * DOM-SVG sheets in ./drawings. P2 ("fără formalități") is the first product.
 */
export * from "./types";
export { PACKAGE_DOCUMENTS, documentsFor, signersFor, foundationFits } from "./documents";
export { checkArt299, eligibility, ELIGIBILITY_RO } from "./conformity";
export { buildProjectData, sheetsFor, roDate } from "./projectData";
export { titleBlockFields, PHASE_RO, DRAFT_STAMP_RO } from "./titleBlock";
export { memoriuP2 } from "./memoriu";
export { cerereArt295 } from "./cerere";
export { PACKAGE_UI, LEVEL_UI, uiText } from "./i18n";
export { livedInOnLow, lowHeightWarningRo, LOW_HEIGHT_UI } from "./lowHeight";
export { materialList, GROUP_RO } from "./materials";
export { montaj, exploatare, intretinere } from "./exploatare";
export { pvChecks, pvIntro, carteTehnica, ghidRnc } from "./receptie";
