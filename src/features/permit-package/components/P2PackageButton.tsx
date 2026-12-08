"use client";

/**
 * Download button for the P2 package PDF. Not mounted anywhere yet: the
 * paywall (Stripe TEST) and the client file form come in a later step, so
 * the caller passes the inputs. react-pdf is loaded only on click.
 */
import { useState } from "react";
import type { ModuleConfig } from "@/features/design/store";
import type { PackageInputs } from "../types";
import { PACKAGE_UI, uiText } from "../i18n";

export default function P2PackageButton({ inp, modules, locale = "ro" }: { inp: PackageInputs; modules: ModuleConfig[]; locale?: string }) {
  const [busy, setBusy] = useState(false);
  const onClick = async () => {
    setBusy(true);
    try {
      const [{ pdf }, { registerPdfFonts }, { P2PackageDocument, packageFileName }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/features/presentation/components/pdf/fonts"),
        import("../pdf/P2Package"),
      ]);
      registerPdfFonts();
      const blob = await pdf(<P2PackageDocument inp={inp} modules={modules} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = packageFileName(inp);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("P2 package PDF failed:", err);
      alert(uiText(PACKAGE_UI.failed, locale));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-col gap-1">
      <button
        onClick={onClick}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-lg bg-brand-teal-800 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-teal-700 disabled:opacity-50 transition-colors"
      >
        {busy ? uiText(PACKAGE_UI.generating, locale) : uiText(PACKAGE_UI.download, locale)}
      </button>
      <p className="text-xs text-gray-500">{uiText(PACKAGE_UI.draftNote, locale)}</p>
    </div>
  );
}
