"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useUiText } from "@/i18n/useUiText";
import type { CityContact } from "../../permits/cityContacts";

/**
 * City-hall urbanism contact card for the permit tracker (PT-1).
 * Unverified contacts show only the office name and a "check with the city
 * hall" note: no phone, e-mail, address or site link, because several of the
 * stored values are known to be wrong (MCA-SPEC-PERMITTRACKER-v1 §1).
 */
export default function PermitCityContact({ contact }: { contact: CityContact }) {
  const t = useTranslations("permits");
  const tx = useUiText();
  const [showContacts, setShowContacts] = useState(false);

  if (!contact.verified) {
    return (
      <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3" data-testid="permit-contact-unverified">
        <div className="text-xs font-bold text-brand-teal-800">{contact.urbanismOffice}</div>
        <p className="mt-1 text-[11px] leading-relaxed text-amber-800">{t("contactsUnverified")}</p>
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-lg border border-brand-teal-200 bg-brand-teal-50/50 p-3">
      <button
        onClick={() => setShowContacts(!showContacts)}
        className="w-full flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <svg className="h-4 w-4 text-brand-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <span className="text-xs font-bold text-brand-teal-800">{contact.urbanismOffice}</span>
        </div>
        <svg className={`h-4 w-4 text-brand-teal-600 transition-transform ${showContacts ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

        {showContacts && (
          <div className="mt-2 pt-2 border-t border-brand-teal-200 space-y-2">
            <div className="flex items-start gap-2">
              <svg className="h-3.5 w-3.5 text-brand-teal-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <div>
                <div className="text-[11px] text-gray-400">{tx("Chief Architect")}</div>
                <div className="text-xs font-semibold text-brand-teal-800">{contact.chiefArchitect}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <svg className="h-3.5 w-3.5 text-brand-teal-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <div>
                <div className="text-[11px] text-gray-400">{tx("Phone")}</div>
                <a href={`tel:${contact.phone}`} className="text-xs font-semibold text-brand-teal-800 hover:underline">
                  {contact.phone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <svg className="h-3.5 w-3.5 text-brand-teal-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <div>
                <div className="text-[11px] text-gray-400">{tx("Email")}</div>
                <a href={`mailto:${contact.email}`} className="text-xs font-semibold text-brand-teal-800 hover:underline">
                  {contact.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <svg className="h-3.5 w-3.5 text-brand-teal-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <div>
                <div className="text-[11px] text-gray-400">{tx("Address")}</div>
                <div className="text-xs text-brand-teal-800">{contact.address}</div>
              </div>
            </div>
            {contact.website && (
              <div className="flex items-start gap-2">
                <svg className="h-3.5 w-3.5 text-brand-teal-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
                <div>
                  <div className="text-[11px] text-gray-400">{tx("Website")}</div>
                  <span className="text-xs text-brand-teal-800">{contact.website}</span>
                </div>
              </div>
            )}
          </div>
        )}
    </div>
  );
}
