"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { requestAccountEmail } from "@/shared/lib/accountEmail";
import { getSupabase, isDemoMode } from "@/shared/lib/supabase";
import { useUiText } from "@/i18n/useUiText";
import { Lock, CheckCircle } from "lucide-react";

/**
 * Update Password Page — user lands here after clicking the reset link in email.
 * Supabase automatically sets the session from the URL hash (recovery token).
 * We then call supabase.auth.updateUser({ password }) to set the new password.
 */

export default function UpdatePasswordPage() {
  const tx = useUiText();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  // Wait for Supabase to pick up the recovery session from URL hash
  useEffect(() => {
    if (isDemoMode) {
      setSessionReady(true);
      return;
    }

    const sb = getSupabase();
    if (!sb) return;

    // Listen for PASSWORD_RECOVERY event
    const { data: { subscription } } = sb.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
        setSessionReady(true);
      }
    });

    // Also check if session already exists (user came via /auth/callback)
    sb.auth.getSession().then(({ data: { session } }) => {
      if (session) setSessionReady(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError(tx("The password must have at least 6 characters."));
      return;
    }

    if (password !== confirmPassword) {
      setError(tx("The two passwords are not the same."));
      return;
    }

    setLoading(true);

    if (isDemoMode) {
      // Demo mode — simulate success
      setSuccess(true);
      setLoading(false);
      return;
    }

    const sb = getSupabase();
    if (!sb) {
      setError(tx("Auth service not available"));
      setLoading(false);
      return;
    }

    const { error: updateError } = await sb.auth.updateUser({ password });

    if (updateError) {
      console.error("[update-password]", updateError.message); // English, from Supabase
      setError(updateError.code === "same_password"
        ? tx("The new password must be different from the old one.")
        : tx("The password could not be changed. Ask for a new link and try again."));
    } else {
      setSuccess(true);

      // Send password-updated confirmation email (fire-and-forget)
      void requestAccountEmail("password_reset_confirm");

      // Redirect to dashboard after 2 seconds
      setTimeout(() => router.push("/dashboard"), 2000);
    }

    setLoading(false);
  };

  if (success) {
    return (
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm text-center">
        <CheckCircle className="mx-auto h-12 w-12 text-emerald-500 mb-4" />
        <h1 className="mb-2 text-2xl font-bold text-brand-teal-800">
          {tx("Password changed")}
        </h1>
        <p className="mb-6 text-sm text-gray-500">
          {tx("Your new password is active. We are taking you to your projects...")}
        </p>
        <Link
          href="/dashboard"
          className="inline-block rounded-lg bg-brand-teal-800 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-teal-700"
        >
          {tx("Go to your projects")}
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-teal-50">
          <Lock className="h-5 w-5 text-brand-teal-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-brand-teal-800">
            {tx("Set a new password")}
          </h1>
          <p className="text-sm text-gray-500">
            {tx("Choose a strong password for your account.")}
          </p>
        </div>
      </div>

      {!sessionReady && !isDemoMode && (
        <div className="mb-4 rounded-lg bg-brand-amber-50 border border-brand-amber-200 px-3 py-2 text-xs text-brand-amber-700">
          {tx("We are checking your link. If it takes too long,")}{" "}
          <Link href="/reset-password" className="font-medium underline">
            {tx("ask for a new one")}
          </Link>.
        </div>
      )}

      {isDemoMode && (
        <div className="mb-4 rounded-lg bg-brand-amber-50 border border-brand-amber-200 px-3 py-2 text-xs text-brand-amber-700">
          {tx("Demo mode: the password is not really changed.")}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label htmlFor="password" className="mb-1 block text-xs font-medium text-gray-600">
            {tx("New password")}
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            placeholder={tx("At least 6 characters")}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand-teal-500 focus:ring-1 focus:ring-brand-teal-500"
          />
        </div>

        <div>
          <label htmlFor="confirm-password" className="mb-1 block text-xs font-medium text-gray-600">
            {tx("The new password once more")}
          </label>
          <input
            id="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
            placeholder={tx("Type it again")}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand-teal-500 focus:ring-1 focus:ring-brand-teal-500"
          />
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-600">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || (!sessionReady && !isDemoMode)}
          className="w-full rounded-lg bg-brand-amber-500 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-amber-600 disabled:opacity-60"
        >
          {loading ? tx("Changing...") : tx("Change the password")}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-gray-500">
        <Link href="/login" className="font-medium text-brand-teal-800 hover:underline">
          {tx("Back to Sign In")}
        </Link>
      </p>
    </div>
  );
}
