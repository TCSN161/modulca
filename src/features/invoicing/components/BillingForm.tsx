"use client";

/**
 * 4.10 — billing data before Stripe Checkout (R12 §9.2). Shown only when the
 * server says invoicing is on (quote → `invoicing: true`). Controlled: the
 * parent keeps the value and sends it with the checkout request; the server
 * validates again (buyer.ts) and never trusts this form.
 */
import { billingErrors, RO_COUNTIES } from "../buyer";
import { BILLING_UI as T, FIELD_UI } from "../i18n";
import type { BillingInput } from "../types";

type Lang = "ro" | "en" | "nl";

interface Props {
  value: BillingInput;
  onChange: (v: BillingInput) => void;
  lang: Lang;
  /** Show the missing fields (after a refused pay click). */
  showErrors?: boolean;
  disabled?: boolean;
}

const COUNTY_OPTIONS = Object.entries(RO_COUNTIES).sort((a, b) => a[1].localeCompare(b[1], "ro"));

export default function BillingForm({ value: v, onChange, lang, showErrors, disabled }: Props) {
  const set = (patch: Partial<BillingInput>) => onChange({ ...v, ...patch });
  const ro = v.country === "RO";
  const company = v.buyerType === "company";
  const errs = billingErrors(v);
  const input = "mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-brand-teal-800 focus:outline-none disabled:bg-gray-50";
  const label = "block text-xs font-medium text-gray-700";

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 space-y-3" data-testid="billing-form">
      <div>
        <h2 className="text-sm font-bold text-brand-teal-800">{T.title[lang]}</h2>
        <p className="mt-1 text-xs text-gray-600">{T.intro[lang]}</p>
      </div>

      <div className="flex gap-4 text-sm" role="radiogroup">
        {(["person", "company"] as const).map((t) => (
          <label key={t} className="flex items-center gap-1.5">
            <input type="radio" name="buyerType" checked={v.buyerType === t} disabled={disabled} onChange={() => set({ buyerType: t })} />
            {T[t][lang]}
          </label>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className={`${label} sm:col-span-2`}>
          {company ? T.companyName[lang] : T.name[lang]}
          <input className={input} value={v.name} disabled={disabled} autoComplete={company ? "organization" : "name"} onChange={(e) => set({ name: e.target.value })} />
        </label>

        {company && (
          <>
            <label className={label}>
              {T.cui[lang]}
              <input className={input} value={v.cui ?? ""} disabled={disabled} placeholder={ro ? "RO12345678" : ""} onChange={(e) => set({ cui: e.target.value })} />
            </label>
            <label className={label}>
              {T.regCom[lang]}
              <input className={input} value={v.regCom ?? ""} disabled={disabled} placeholder={ro ? "J40/123/2020" : ""} onChange={(e) => set({ regCom: e.target.value })} />
            </label>
          </>
        )}

        <label className={label}>
          {T.country[lang]}
          <select className={input} value={ro ? "RO" : "XX"} disabled={disabled} onChange={(e) => set({ country: e.target.value === "RO" ? "RO" : "", county: "", sector: "" })}>
            <option value="RO">{T.romania[lang]}</option>
            <option value="XX">{T.otherCountry[lang]}</option>
          </select>
        </label>
        {!ro && (
          <label className={label}>
            {T.countryCode[lang]}
            <input className={input} value={v.country} maxLength={2} disabled={disabled} onChange={(e) => set({ country: e.target.value.toUpperCase() })} />
          </label>
        )}

        <label className={label}>
          {ro ? T.county[lang] : T.region[lang]}
          {ro ? (
            <select className={input} value={v.county} disabled={disabled} onChange={(e) => set({ county: e.target.value, sector: "" })}>
              <option value="">{T.choose[lang]}</option>
              {COUNTY_OPTIONS.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
            </select>
          ) : (
            <input className={input} value={v.county} disabled={disabled} onChange={(e) => set({ county: e.target.value })} />
          )}
        </label>

        {ro && v.county === "B" ? (
          <label className={label}>
            {T.sector[lang]}
            <select className={input} value={v.sector ?? ""} disabled={disabled} onChange={(e) => set({ sector: e.target.value })}>
              <option value="">{T.choose[lang]}</option>
              {["1", "2", "3", "4", "5", "6"].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
        ) : (
          <label className={label}>
            {T.city[lang]}
            <input className={input} value={v.city} disabled={disabled} autoComplete="address-level2" onChange={(e) => set({ city: e.target.value })} />
          </label>
        )}

        <label className={`${label} sm:col-span-2`}>
          {T.street[lang]}
          <input className={input} value={v.street} disabled={disabled} autoComplete="street-address" onChange={(e) => set({ street: e.target.value })} />
        </label>
      </div>

      {!company && (
        <>
          <p className="text-[11px] text-gray-500">{T.noCnp[lang]}</p>
          <label className="flex items-start gap-2 text-xs text-gray-800">
            <input type="checkbox" className="mt-0.5" checked={v.waiveWithdrawal === true} disabled={disabled} onChange={(e) => set({ waiveWithdrawal: e.target.checked })} data-testid="billing-waive" />
            <span>{T.waive[lang]}</span>
          </label>
        </>
      )}

      {showErrors && errs.length > 0 && (
        <p className="text-xs text-amber-800" data-testid="billing-errors">
          {T.fix[lang]} {errs.map((f) => FIELD_UI[f][lang]).join(", ")}
        </p>
      )}
    </section>
  );
}
