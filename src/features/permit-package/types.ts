/**
 * 5.21 — permit package (P0–P4) data model.
 * Spec: docs/MCA-DOC-PACHETE-CONTINUT-P0-P4-2026-12-08.md §1–§3,
 * levels: docs/MCA-DOC-NIVELURI-AUTORIZARE-ANEXA-2026-12-07.md.
 *
 * Every document exists once as a template; an order fills it from three
 * sources: A (client file), B (site data), C (project from the app).
 * Draft, not legal advice: every generated page says
 * "ciornă — de verificat de arhitect" until the partner architect reviews.
 */
import type { LocalText } from "@/features/design/rules/types";
import type { HeightVariant } from "@/features/design/annex/moduleHeight";
import type { SitePlanInput } from "./sitePlan";

export type { LocalText };

/** P0 concept · P1 terrace/pergola · P2 annex no formalities · P3 notification · P4 building permit. */
export type PackageLevel = "P0" | "P1" | "P2" | "P3" | "P4";
export const PACKAGE_LEVELS: PackageLevel[] = ["P0", "P1", "P2", "P3", "P4"];

/**
 * Foundation, 3 variants in every package (Costin, 8 Dec 2026):
 * (a) pads / slabs laid on the ground, no excavation — P2 default;
 * (b) screw piles — P2 only with the town hall's written answer (art. 295 (9)), else P3;
 * (c) concrete raft / strip foundation — P3 / P4.
 */
export type FoundationVariant = "pads" | "screw-piles" | "concrete";
export const FOUNDATION_VARIANTS: FoundationVariant[] = ["pads", "screw-piles", "concrete"];

/** A. Client file — personal data, kept only as long as needed (GDPR). */
export interface ClientData {
  fullName: string;
  /** Default blank (handwritten) until the privacy decision (R3b §8). */
  cnp?: string;
  idDocument?: string;
  domicile?: string;
  /** 5.31 (F-NOT_01 §2): owner of the plot or the owner's proxy (împuternicit). */
  ownerRole?: "owner" | "proxy";
  email?: string;
  phone?: string;
  /** Plot address (street, number, locality, county). */
  plotAddress: string;
  locality?: string;
  county?: string;
  cadastralNo?: string;
  landBookNo?: string;
  /** Plot area from the land book, m². */
  plotAreaM2?: number;
}

/** "Unknown" stays explicit: the client or the urbanism certificate must answer. */
export type TriState = "yes" | "no" | "unknown";

/** B. Site data — PermitTracker answers or the urbanism certificate. */
export interface SiteData {
  rural: TriState;
  intravilan: TriState;
  metropolitanArea: TriState;
  protectedArea: TriState;
  /** A single-family house already exists on the plot (art. 299 (2) c): "lângă o locuință"). */
  nextToHouse: TriState;
  /** Area of the other annexes already on the plot, m² (cumulated limit 20 m²). */
  otherAnnexesM2?: number;
  /** The client confirms PUG / RLU (local rules) are respected. */
  pugRespected: TriState;
  /** Minimum distances to boundaries and to the house, m (from the site plan). */
  distanceToBoundaryM?: number;
  distanceToHouseM?: number;
  /** PUG / UTR reference if known. */
  utr?: string;
  /** 5.32 (P4 avize): access from a county / national road needs the road manager and the traffic police. */
  roadAccess?: "local" | "county-national" | "unknown";
}

/** C. Project — from the design app (modules, height, foundation, materials). */
export interface ProjectData {
  /** Project number, e.g. "MCA-2026-0001". */
  projectNo: string;
  projectTitle: string;
  /** Annex kind (annexTypes.ts), e.g. "garden-office". */
  annexKind?: string;
  /** Use in Romanian for the written parts, e.g. "birou de grădină". */
  useRo: string;
  moduleCount: number;
  /** Grid footprint, modules (cols × rows). */
  gridCols: number;
  gridRows: number;
  heightVariant: HeightVariant;
  foundation: FoundationVariant;
  /** Built area (exterior footprint), m². */
  builtAreaM2: number;
  /** Usable (interior) area, m². */
  usableAreaM2: number;
  /** Total height from the ground, m. */
  totalHeightM: number;
  /** Clear height inside, m. */
  clearHeightM: number;
  /** Lived-in uses placed on a low module (Romanian), for the warning (lowHeight.ts). */
  lowClearanceUsesRo?: string[];
  /** 5.29: exterior doors in Romanian, from the door data (projectData entranceDoorsRo). */
  entranceDoorsRo?: string[];
  /** Rooms with timber panelling instead of gypsum fibre, in Romanian (design/specs/lining.ts). */
  timberLinedRo?: string[];
  structure: "timber";
  roof: "flat";
  claddingRo: string;
  colorRo: string;
  /** Installations (electric only for now). */
  electrical: boolean;
  /** Issue date, ISO yyyy-mm-dd. */
  date: string;
}

export interface PackageInputs {
  level: PackageLevel;
  client: ClientData;
  site: SiteData;
  project: ProjectData;
  /** 5.24: text drawn across every page of an unpaid preview (e.g. "PREVIZUALIZARE — neplătit"). */
  watermark?: string;
  /** 5.27 (A11): finish level of the design (FINISH_LEVELS id) for the estimated-cost page; default "standard". */
  finishLevel?: string;
  /**
   * 5.27 (A10): optional render / 3D snapshot of the project for the "Imagini" page
   * (data URL or absolute URL). TODO: pass the latest saved render from the
   * package page; without it the page shows the vector axonometries only.
   */
  renderImage?: string;
  /** 5.30: plot outline, existing house and annex position for the site plan (A-00); indicative layout when missing. */
  sitePlan?: SitePlanInput;
}

export type DocKind = "written" | "drawn" | "form";
/** Who signs: nobody, the client, or the designers (architect with TNA, engineer). */
export type Signer = "none" | "client" | "designers";
/** ready = generated by this module today; planned = template still to build (§3). */
export type DocStatus = "ready" | "planned";

export interface PackageDocument {
  id: string;
  kind: DocKind;
  title: LocalText;
  levels: PackageLevel[];
  signer: Signer;
  status: DocStatus;
  /** Only for one foundation variant (e.g. the art. 295 (9) request for screw piles). */
  foundation?: FoundationVariant;
  /** Drawn sheets: scale text, e.g. "1:50". */
  scale?: string;
}

/** One sheet of the drawing set (title block + borderou line). */
export interface SheetInfo {
  /** e.g. "A-01". */
  number: string;
  titleRo: string;
  scale: string;
  /** Paper format, e.g. "A3". */
  format: "A3" | "A4";
}
