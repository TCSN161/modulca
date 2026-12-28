/** Helpers for /auth/callback, where every Supabase e-mail link and Google sign-in comes back. */

/** The password reset e-mail returns here. The mark is in the query, because Supabase empties the hash early. */
export const RECOVERY_CALLBACK_PATH = "/auth/callback?flow=recovery";

export function isRecoveryCallback(search: string, hash: string): boolean {
  return (
    new URLSearchParams(search).get("flow") === "recovery" ||
    new URLSearchParams(hash.replace(/^#/, "")).get("type") === "recovery"
  );
}

/** Expired or used links come back with an error and no new session. */
export function callbackHasError(search: string, hash: string): boolean {
  return new URLSearchParams(search).has("error") || new URLSearchParams(hash.replace(/^#/, "")).has("error");
}

/** Full page load, so the server sees the new cookie. Kept here so tests can watch it. */
export function goToPage(path: string): void {
  window.location.href = path;
}
