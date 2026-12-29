"use client";

import { clearConsent } from "@/shared/lib/analyticsConsent";

/** Cookie page: forget the choice and show the banner again. */
export default function ChangeConsentButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        clearConsent();
        window.location.reload();
      }}
      className="mt-3 min-h-[44px] rounded-lg border border-brand-olive-700 px-4 py-2 text-sm font-semibold text-brand-olive-700 hover:bg-white"
    >
      {label}
    </button>
  );
}
