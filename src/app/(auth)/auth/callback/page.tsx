"use client";

import { useEffect, useState } from "react";
import { callbackHasError, goToPage, isRecoveryCallback } from "@/shared/lib/authCallback";
import { getSupabase } from "@/shared/lib/supabase";
import { takeReturnTo } from "@/shared/lib/returnTo";
import { accountBlockedText, isBlockedCallback } from "@/features/account-deletion/blockedText";
import { afterSignIn } from "@/features/guest-project/guestProject";
import { useUiText } from "@/i18n/useUiText";
import { Loader2 } from "lucide-react";

/**
 * Auth Callback Page — handles Supabase redirects for:
 * - Google OAuth callback (token in URL hash)
 * - Password reset callback (token in URL hash)
 * - Email confirmation callback
 *
 * Key insight: Supabase sets the session client-side, but our middleware
 * checks cookies server-side. We must set the `modulca-auth-active` cookie
 * BEFORE redirecting, so middleware allows access to /dashboard.
 *
 * We use window.location.href (full page navigation) instead of router.replace
 * so the middleware sees the cookie on the next server request.
 */

function setAuthCookie() {
  document.cookie =
    "modulca-auth-active=1; path=/; max-age=2592000; SameSite=Lax";
}

function redirectTo(path: string) {
  // Use full navigation (not Next.js router) so middleware runs fresh
  // and picks up the newly set cookie
  goToPage(path);
}

export default function AuthCallbackPage() {
  const tx = useUiText();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      const sb = getSupabase();
      if (!sb) {
        // Demo mode — set cookie and go to dashboard
        setAuthCookie();
        redirectTo("/dashboard");
        return;
      }

      // Check the URL hash for the type of callback
      const hash = window.location.hash;
      const isRecovery = isRecoveryCallback(window.location.search, hash);

      // Never offer a new password on an older session when the reset link itself was refused
      if (isRecovery && callbackHasError(window.location.search, hash)) {
        setError("This link has expired or was already used. Please ask for a new one.");
        return;
      }

      // Google sign-in to an account that waits for deletion comes back with an error, not a session
      if (isBlockedCallback(window.location.search, hash)) {
        setError(accountBlockedText());
        return;
      }

      try {
        // Listen for auth state change FIRST (before getSession)
        // This catches the token exchange as it happens
        const { data: { subscription } } = sb.auth.onAuthStateChange(
          (event, session) => {
            console.log("[ModulCA] Auth callback event:", event);

            // Supabase may have read the link before we listened: then any session event is the reset link
            if (event === "PASSWORD_RECOVERY" || (isRecovery && session)) {
              subscription.unsubscribe();
              setAuthCookie();
              redirectTo("/update-password");
              return;
            }

            if (
              event === "SIGNED_IN" ||
              event === "TOKEN_REFRESHED" ||
              event === "INITIAL_SESSION"
            ) {
              if (session) {
                subscription.unsubscribe();
                setAuthCookie();
                redirectTo(afterSignIn(takeReturnTo()));
                return;
              }
            }
          }
        );

        // Timeout after 10 seconds — if nothing happened, show error
        setTimeout(() => {
          subscription.unsubscribe();
          setError(
            "Signing in took too long. Please try again."
          );
        }, 10000);
      } catch (err) {
        console.error("[ModulCA] Auth callback error:", err);
        setError("You could not be signed in");
      }
    };

    handleCallback();
  }, []);

  if (error) {
    return (
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm text-center">
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
          {tx(error)}
        </div>
        <a
          href="/login"
          className="inline-block rounded-lg bg-brand-teal-800 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-teal-700"
        >
          {tx("Back to Sign In")}
        </a>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm text-center">
      <Loader2 className="mx-auto h-8 w-8 animate-spin text-brand-teal-600 mb-4" />
      <p className="text-sm text-gray-500">{tx("Signing you in...")}</p>
      <p className="mt-2 text-xs text-gray-400">
        {tx("You will be taken on automatically.")}
      </p>
    </div>
  );
}
