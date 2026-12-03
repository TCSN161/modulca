/**
 * Browser-side referral constants (4.07). `/register?ref=CODE` (or any page) → the code is kept in
 * localStorage for 30 days and sent with the next POST /api/beta/claim (sign-up / login).
 */

export const REFERRAL_CODE_STORAGE_KEY = "mca_referral_code";
export const REFERRAL_CODE_TTL_DAYS = 30;

/** Stored shape: "CODE|epochMs". Returns the code while it is younger than 30 days. */
export function readStoredReferralCode(raw: string | null, now: number = Date.now()): string | null {
  if (!raw) return null;
  const [code, at] = raw.split("|");
  const t = Number(at);
  if (!code || !Number.isFinite(t) || now - t > REFERRAL_CODE_TTL_DAYS * 86_400_000) return null;
  return code.slice(0, 32);
}

export function encodeStoredReferralCode(code: string, now: number = Date.now()): string {
  return `${code.trim().slice(0, 32)}|${now}`;
}
