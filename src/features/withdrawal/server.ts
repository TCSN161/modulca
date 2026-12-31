/**
 * Server side of the withdrawal function: records the statement and sends the two emails.
 * It never refunds, never cancels a subscription and never calls Stripe: a person does that.
 *
 * Received = stored OR emailed to the team. Only then is the acknowledgement sent.
 */
import * as Sentry from "@sentry/nextjs";
import { COMPANY } from "@/shared/config/company";
import { sendEmail } from "@/shared/lib/email";
import { getSupabaseServer } from "@/shared/lib/supabase-server";
import { dailyAllow, isMissingTable } from "@/features/leads/server";
import { ackFailedEmail, acknowledgementEmail, teamWithdrawalEmail, type Receipt } from "./emails";
import { isoDay } from "./format";
import type { Withdrawal } from "./schema";

/** All visitors together. Apart from the lead forms' cap: their traffic must not stop an acknowledgement. */
const ACKS_PER_DAY = 30;
/** General limitation period in Romania (3 years): the statement is evidence for both sides. */
const RETENTION_DAYS = 3 * 365 + 1;

function report(err: unknown, action: string) {
  const e = err instanceof Error ? err : new Error((err as { message?: string } | null)?.message ?? String(err));
  Sentry.captureException(e, { tags: { source: "withdrawal", action } });
}

/** The day is the Romanian one, the same as the date shown to the consumer. */
const newReference = (now: Date) =>
  `RET-${isoDay(now).replace(/-/g, "")}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

const send = async (mail: Parameters<typeof sendEmail>[0]) => !!(await sendEmail(mail)).success;

export type WithdrawalResult = (Receipt & { acknowledged: boolean }) | null;

/** null = neither stored nor emailed: the form then shows our email address. */
export async function receiveWithdrawal(w: Withdrawal, userId: string | null, now: Date): Promise<WithdrawalResult> {
  const receipt: Receipt = { reference: newReference(now), receivedAt: now.toISOString() };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = getSupabaseServer() as any;

  let stored = false;
  if (sb) {
    const { error } = await sb.from("withdrawal_requests").insert({
      reference: receipt.reference,
      received_at: receipt.receivedAt,
      locale: w.locale,
      name: w.name,
      email: w.email,
      contract: w.contract,
      details: w.details || null,
      user_id: userId,
    });
    stored = !error;
    if (error && !isMissingTable(error)) report(error, "store");
    if (stored) {
      const before = new Date(now.getTime() - RETENTION_DAYS * 86_400_000).toISOString();
      await sb.from("withdrawal_requests").delete().lt("received_at", before);
    }
  }

  const toTeam = { to: COMPANY.contact.email };
  const teamTold = await send({ ...toTeam, replyTo: w.email, ...teamWithdrawalEmail(w, receipt, { stored }) });
  if (!teamTold) report(new Error(`withdrawal ${receipt.reference}: the email to the team failed (stored: ${stored})`), "team-email");
  if (!stored && !teamTold) return null;

  const acknowledged =
    (await dailyAllow("withdrawal:acks", ACKS_PER_DAY)) &&
    (await send({ to: w.email, replyTo: COMPANY.contact.email, ...acknowledgementEmail(w, receipt) }));
  if (acknowledged) {
    if (stored) await sb.from("withdrawal_requests").update({ acknowledged_at: new Date().toISOString() }).eq("reference", receipt.reference);
  } else {
    report(new Error(`withdrawal ${receipt.reference}: acknowledgement not sent`), "acknowledgement");
    await send({ ...toTeam, ...ackFailedEmail(receipt) });
  }
  return { ...receipt, acknowledged };
}
