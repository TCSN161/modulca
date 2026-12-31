"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import type { Locale } from "@/i18n/config";
import { useAuthStore } from "@/features/auth/store";
import { Field, Honeypot, inputCls, MailLink, SendError, TextField } from "@/features/leads/components/fields";
import { LEADS_UI } from "@/features/leads/i18n";
import { sendWithdrawal, type WithdrawalOutcome } from "../client";
import { CONTRACT_KINDS, type ContractKind } from "../contracts";
import { formatMoment } from "../format";
import { WITHDRAWAL_UI as T } from "../i18n";

export default function WithdrawalForm() {
  const lang = useLocale() as Locale;
  const { userName, userEmail } = useAuthStore();
  const selectId = useId();
  // null = not touched yet: shows the account's value, which arrives after hydration
  const [typedName, setName] = useState<string | null>(null);
  const [typedEmail, setEmail] = useState<string | null>(null);
  const [contract, setContract] = useState<ContractKind | "">("");
  const [details, setDetails] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<WithdrawalOutcome | null>(null);
  const name = typedName ?? userName ?? "";
  const email = typedEmail ?? userEmail ?? "";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || !contract) return;
    setBusy(true);
    setOutcome(await sendWithdrawal({ locale: lang, name, email, contract, details, website }));
    setBusy(false);
  };

  if (outcome?.status === "ok") {
    const sent = [
      [T.name[lang], name],
      [T.contract[lang], contract && T.kinds[contract][lang]],
      [T.detailsNeeded[lang], details.trim()],
      [T.receivedAt[lang], formatMoment(outcome.receivedAt, lang)],
      [T.reference[lang], outcome.reference],
    ].filter(([, v]) => v);
    return (
      <div role="status" className="rounded-[12px] border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900" data-testid="withdrawal-sent">
        <p className="text-base font-semibold">{T.sentTitle[lang]}</p>
        <p className="mt-1">{(outcome.acknowledged ? T.sentAck : T.sentNoAck)[lang].replace("{email}", () => email.trim())}</p>
        <dl className="mt-4 space-y-2">
          {sent.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs font-semibold">{k}</dt>
              <dd className="whitespace-pre-wrap break-words">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4">{T.sentNext[lang]}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="relative space-y-4" data-testid="withdrawal-form">
      <Honeypot value={website} onChange={setWebsite} />
      <p className="text-sm text-brand-charcoal">{T.statement[lang]}</p>
      <Field label={T.name[lang]} value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} autoComplete="name" />
      <div>
        <label htmlFor={selectId} className="mb-1 block text-xs font-semibold text-brand-charcoal">{T.contract[lang]}</label>
        <select id={selectId} className={inputCls} value={contract} onChange={(e) => setContract(e.target.value as ContractKind | "")} required>
          <option value="">{T.pick[lang]}</option>
          {CONTRACT_KINDS.map((k) => <option key={k} value={k}>{T.kinds[k][lang]}</option>)}
        </select>
      </div>
      <div>
        <TextField
          label={(contract === "other" ? T.detailsNeeded : T.details)[lang]}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          required={contract === "other"}
          maxLength={1000}
          rows={2}
        />
        <p className="mt-1 text-xs text-brand-gray">{T.detailsHint[lang]}</p>
      </div>
      <Field label={T.email[lang]} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={254} autoComplete="email" />
      <p className="text-xs leading-relaxed text-brand-gray">
        {T.privacy[lang]} <Link href="/privacy" className="underline">{LEADS_UI.privacyLink[lang]}</Link>.
      </p>
      <SendError outcome={outcome?.status ?? null} lang={lang} />
      <button type="submit" disabled={busy} className="btn-primary min-h-[44px] w-full disabled:opacity-50 sm:w-auto">
        {busy ? LEADS_UI.sending[lang] : T.confirm[lang]}
      </button>
      <p className="text-xs text-brand-gray">{T.alternative[lang]} <MailLink />.</p>
    </form>
  );
}
