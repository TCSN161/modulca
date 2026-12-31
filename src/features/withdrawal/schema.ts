/**
 * Online withdrawal statement (OUG 34/2014 art. 11^1 alin. (4)): name, contract, email for the confirmation.
 * It never asks for a reason: none is owed (art. 9 alin. (1)).
 */
import { z } from "zod";
import { LOCALES } from "@/i18n/config";
import { email, oneLine, text } from "@/features/leads/schema";
import { CONTRACT_KINDS } from "./contracts";

export const withdrawalSchema = z
  .object({
    locale: z.enum(LOCALES).catch("ro"),
    name: oneLine(120).pipe(z.string().min(1)),
    email,
    contract: z.enum(CONTRACT_KINDS),
    /** Order / invoice number, date, account email. Needed only when the kind does not say what the contract is. */
    details: text(1000).optional(),
    /** Honeypot. */
    website: z.string().max(500).optional(),
  })
  .refine((w) => w.contract !== "other" || !!w.details, { path: ["details"] });

export type Withdrawal = z.infer<typeof withdrawalSchema>;
export type WithdrawalInput = z.input<typeof withdrawalSchema>;
