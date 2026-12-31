"use client";

import { useEffect, useState } from "react";
import { authHeaders } from "@/shared/lib/authHeaders";
import type { RetentionReport } from "@/features/retention/purge";
import type { PurgeEntry, PurgeReport } from "./purge";

type Data = PurgeReport & { purgeEnabled: boolean; retentionEnabled?: boolean; retention?: RetentionReport };

function RetentionLines({ r, on }: { r: RetentionReport; on: boolean }) {
  const { kept } = r.trash;
  const lines = [
    ["AI log older than 90 days", r.aiLog.due, r.aiLog.error],
    ["Cached pictures older than 90 days", r.pictureCache.due, r.pictureCache.error],
    ["Projects in the trash for more than 30 days", r.trash.due, r.trash.error],
  ] as const;
  return (
    <div className="mt-4 border-t border-brand-bone-300/60 pt-3">
      <p className="mb-2 text-brand-gray">
        {on ? "Old data: cleaning is ON, the next daily run deletes these." : "Old data: cleaning is OFF, nothing is deleted. This is what would go."}
      </p>
      <ul className="space-y-1 text-brand-charcoal">
        {lines.map(([label, due, error]) => (
          <li key={label}>{label}: <b>{due}</b>{error && <span className="text-red-600"> ({error})</span>}</li>
        ))}
        <li className="text-brand-gray">
          Of these projects we keep: {kept.ordered} with an order, {kept.usedByCopy} with pictures used by a copy, {kept.accountClosing} of accounts being closed.
        </li>
      </ul>
    </div>
  );
}

const REASONS: Record<string, string> = {
  old_request: "Requested before automatic deletion existed: decide by hand",
  not_blocked: "Sign-in is not blocked: check the account",
  signed_in_after_request: "Signed in after the request: ask the person",
  subscription_active: "Has a subscription that can still charge",
  subscription_unknown: "Could not check the subscription in Stripe",
  lookup_failed: "Could not read the account",
};

function detail(a: PurgeEntry): string {
  if (a.state === "waiting") return `Will be deleted after ${new Date(a.dueAt ?? "").toLocaleDateString()}`;
  if (a.state === "due") return `Ready to delete: ${a.files ?? 0} project images, ${a.galleryRenders ?? 0} gallery images`;
  if (a.state === "failed") return a.error ?? "Error";
  return REASONS[a.reason ?? ""] ?? "Needs a check";
}

/** /admin: accounts waiting for deletion. Read only; the daily job does the deleting. */
export function AccountDeletionsCard() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/account-deletions", { headers: await authHeaders() });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = (await res.json()) as Data;
        if (live) setData(body);
      } catch (err) {
        if (live) setError(err instanceof Error ? err.message : "Failed to load");
      }
    })();
    return () => { live = false; };
  }, []);

  return (
    <section className="mb-8">
      <h2 className="text-lg font-bold text-brand-charcoal mb-3">Account Deletions</h2>
      <div className="rounded-[12px] border border-brand-bone-300/60 bg-white p-4 text-sm">
        {error && <p className="text-red-600">{error}</p>}
        {!data && !error && <p className="text-brand-gray">Loading...</p>}
        {data && (
          <>
            <p className="mb-3 text-brand-gray">
              {data.purgeEnabled
                ? "Automatic deletion is ON: accounts marked “due” are erased by the next daily run."
                : "Automatic deletion is OFF: nothing is erased. This is what would happen."}
            </p>
            {data.skipped && <p className="text-red-600">{data.skipped}</p>}
            {!data.skipped && data.accounts.length === 0 && <p className="text-brand-charcoal">No deletion requests.</p>}
            <ul className="divide-y divide-brand-bone-300/30">
              {data.accounts.map((a) => (
                <li key={a.id} className="flex flex-wrap gap-x-3 py-2">
                  <span className="font-bold uppercase text-xs text-brand-charcoal">{a.state}</span>
                  <span className="text-brand-charcoal">{a.email}</span>
                  <span className="text-brand-gray">{detail(a)}</span>
                </li>
              ))}
            </ul>
            {data.truncated && <p className="mt-2 text-amber-700">Only the 200 oldest requests are shown.</p>}
            {data.retention && <RetentionLines r={data.retention} on={data.retentionEnabled === true} />}
          </>
        )}
      </div>
    </section>
  );
}
