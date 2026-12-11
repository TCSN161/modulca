"use client";

/**
 * 5.24 — browser side of package sales: calls to /api/packages/* and the PDF
 * download (react-pdf loaded only on click). The server decides price,
 * eligibility and paid state; nothing here is trusted by the server.
 */
import { authHeaders } from "@/shared/lib/authHeaders";
import type { ModuleConfig } from "@/features/design/store";
import type { P2Dossier } from "../dossier/types";
import type { PackageInputs } from "../types";
import type { P2Eligibility } from "./eligibility";
import type { P3SaleEligibility } from "./eligibilityP3";
import type { PackageQuote } from "./pricing";
import type { BillingInput } from "@/features/invoicing/types";

export interface QuoteResponse {
  enabled: boolean;
  mode?: "cloud" | "demo";
  /** 5.35: quote.level = "P3" when the server sells P3 to this project (PACKAGE_SALES_P3_ENABLED). */
  quote?: PackageQuote;
  eligibility?: P2Eligibility | P3SaleEligibility;
  paid?: boolean;
  ordersReady?: boolean;
  /** 4.10: invoicing on → the page asks billing data before checkout. */
  invoicing?: boolean;
  projectName?: string;
  modules?: ModuleConfig[];
  dossier?: P2Dossier;
  error?: string;
  code?: string;
}

export interface SaleBody {
  projectId: string;
  modules: ModuleConfig[];
  dossier: P2Dossier;
  projectName?: string;
  locale?: string;
  /** 4.10: sent only when the quote said `invoicing: true`. */
  billing?: BillingInput;
}

async function post<T>(path: string, body: unknown): Promise<{ status: number; data: T }> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(await authHeaders()) },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as T;
  return { status: res.status, data };
}

export async function fetchQuote(b: SaleBody): Promise<QuoteResponse> {
  const { status, data } = await post<QuoteResponse>("/api/packages/quote", b);
  if (status === 404 && (data as QuoteResponse).enabled === false) return { enabled: false };
  return { ...data, enabled: true };
}

export async function startCheckout(b: SaleBody): Promise<{ url?: string; paid?: boolean; code?: string; reasons?: string[]; fields?: string[] }> {
  const { data } = await post<{ url?: string; paid?: boolean; code?: string; reasons?: string[]; fields?: string[] }>("/api/packages/checkout", b);
  return data;
}

export async function confirmPayment(b: SaleBody & { sessionId: string }): Promise<boolean> {
  const { data } = await post<{ paid?: boolean }>("/api/packages/confirm", b);
  return data.paid === true;
}

/** Demo mode keeps the paid Checkout Session id per project (no order table without Supabase). */
const PAID_KEY = "modulca-p2-session:";
export const rememberSession = (projectId: string, sessionId: string) => {
  try { localStorage.setItem(PAID_KEY + projectId, sessionId); } catch { /* ignore */ }
};
export const rememberedSession = (projectId: string): string | null => {
  try { return localStorage.getItem(PAID_KEY + projectId); } catch { return null; }
};

/**
 * Build the package PDF in the browser and save it (watermarked when `inp.watermark` is set).
 * 5.35: the level comes from `inp.level` (P2, or the P3 notification package).
 */
export async function downloadPackagePdf(inp: PackageInputs, modules: ModuleConfig[]): Promise<void> {
  const [{ pdf }, { registerPdfFonts }, { packageFileName }, { PermitPackageDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("@/features/presentation/components/pdf/fonts"),
    import("../pdf/P2Package"),
    import("../pdf/P3Package"),
  ]);
  registerPdfFonts();
  const blob = await pdf(<PermitPackageDocument inp={inp} modules={modules} />).toBlob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = inp.watermark ? packageFileName(inp).replace(/\.pdf$/, "-previzualizare.pdf") : packageFileName(inp);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
