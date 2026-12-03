"use client";

import { useEffect, useState } from "react";
import { authHeaders } from "@/shared/lib/authHeaders";

/** GET /api/referral (4.07). Counts only — never the friends' identities. */
export interface ReferralData {
  enabled: true;
  rewardsEnabled: boolean;
  code: string;
  link: string;
  inBeta: boolean;
  rules: {
    friendTrialDays: number;
    activationWindowDays: number;
    activationHoldDays: number;
    paidHoldDays: number;
    maxMonthsPerYear: number;
    maxPending: number;
  };
  stats: { pending: number; activated: number; paid: number; rejected: number; monthsThisYear: number; monthsCap: number } | null;
  bonusPremiumUntil: string | null;
}

/** Dev-only test hook (never read in production): a ReferralData JSON in localStorage replaces the GET. */
export const REFERRAL_MOCK_STORAGE_KEY = "mca_referral_mock";

/** null = hidden (REFERRAL_ENABLED off, migration missing, demo, signed out, error). */
export async function fetchReferral(): Promise<ReferralData | null> {
  if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(REFERRAL_MOCK_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as ReferralData;
    } catch { /* */ }
  }
  try {
    const headers = await authHeaders();
    if (!headers.Authorization) return null;
    const res = await fetch("/api/referral", { headers, cache: "no-store" });
    if (!res.ok) return null;
    const body = (await res.json()) as { enabled?: boolean };
    return body.enabled ? (body as ReferralData) : null;
  } catch {
    return null;
  }
}

export function useReferral(enabled: boolean) {
  const [data, setData] = useState<ReferralData | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    fetchReferral().then((d) => {
      if (!live) return;
      setData(d);
      setLoaded(true);
    });
    return () => {
      live = false;
    };
  }, [enabled]);
  return { data, loaded };
}

export type FriendStatus = "pending" | "activated" | "paid";

/** Anonymous rows "Friend 1 — paid", … built from the counts (paid first, then active, then pending). */
export function friendRows(stats: ReferralData["stats"]): FriendStatus[] {
  if (!stats) return [];
  return [
    ...Array<FriendStatus>(Math.max(0, stats.paid)).fill("paid"),
    ...Array<FriendStatus>(Math.max(0, stats.activated)).fill("activated"),
    ...Array<FriendStatus>(Math.max(0, stats.pending)).fill("pending"),
  ];
}

/** WhatsApp share URL; the user sends it from their own app (we never send invites). */
export function whatsappShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function mailtoShareUrl(subject: string, body: string): string {
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
