/** What a consumer can withdraw from. Apart from schema.ts, so the form does not download the validation library. */
export const CONTRACT_KINDS = ["subscription", "package", "other"] as const;
export type ContractKind = (typeof CONTRACT_KINDS)[number];

export const WITHDRAWAL_PATH = "/retragere";
