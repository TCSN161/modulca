"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useAuthStore } from "@/features/auth/store";
import { listDeletedProjects, restoreProject, type ProjectRecord } from "@/features/auth/projectService";
import { useAuthReady } from "@/features/design/hooks/useAuthReady";
import { formatPlanDate } from "@/features/plan-limits/usePlanProjects";
import { ProjectThumb } from "@/features/plan-limits/components/ProjectThumb";

const DAY_MS = 86_400_000;

/** `keepDays`: how long a project stays here before the daily cleaning may remove it; null while the cleaning is off. */
export function TrashPage({ keepDays }: { keepDays: number | null }) {
  const t = useTranslations("trash");
  const locale = useLocale();
  const authReady = useAuthReady();
  const userId = useAuthStore((s) => s.userId);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;
    const r = await listDeletedProjects(userId);
    if (r.ok) setProjects(r.value);
    setState(r.ok ? "ready" : "error");
  }, [userId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state changes only after the list arrives
    if (authReady) void load();
  }, [authReady, load]);

  const restore = async (p: ProjectRecord) => {
    if (!userId || busyId) return;
    setBusyId(p.id);
    setMessage(null);
    const r = await restoreProject(userId, p.id);
    setBusyId(null);
    if (r.ok) {
      setProjects((prev) => prev.filter((x) => x.id !== p.id));
      setMessage({ kind: "ok", text: t("restored", { name: p.name }) });
    } else {
      setMessage({ kind: "error", text: t("restoreFailed") });
    }
  };

  return (
    <main className="min-h-screen bg-brand-bone-100">
      <div className="max-w-2xl mx-auto py-8 px-4 md:px-6">
        <Link href="/dashboard" className="text-sm font-semibold text-brand-olive-700 hover:text-brand-olive-900">
          ← {t("back")}
        </Link>
        <h1 className="mt-4 text-2xl md:text-3xl font-bold text-brand-charcoal tracking-heading">{t("title")}</h1>
        <p className="mt-2 text-sm text-brand-gray">{keepDays ? t("introDays", { days: keepDays }) : t("intro")}</p>

        <p role="status" className={message ? `mt-4 rounded-[12px] border p-3 text-sm ${message.kind === "ok" ? "bg-green-50 border-green-200 text-green-800" : "bg-red-50 border-red-200 text-red-800"}` : "sr-only"}>
          {message?.text}
        </p>

        <div className="mt-6">
          {authReady && !userId ? (
            <div className="rounded-[16px] border border-dashed border-brand-bone-400 bg-white p-8 text-center text-sm text-brand-gray">
              <p>{t("signIn")}</p>
              <Link href="/login" className="btn-primary mt-4 inline-block text-sm">{t("signInLink")}</Link>
            </div>
          ) : state === "loading" ? (
            <div className="flex justify-center py-16" aria-label={t("loading")}>
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-olive-700 border-t-transparent" />
            </div>
          ) : state === "error" ? (
            <div className="rounded-[16px] border border-dashed border-brand-bone-400 bg-white p-8 text-center text-sm text-brand-gray">
              <p>{t("loadFailed")}</p>
              <button onClick={() => { setState("loading"); void load(); }} className="btn-primary mt-4 text-sm">{t("retry")}</button>
            </div>
          ) : projects.length === 0 ? (
            <p className="rounded-[16px] border border-dashed border-brand-bone-400 bg-white p-8 text-center text-sm text-brand-gray">{t("empty")}</p>
          ) : (
            <ul className="space-y-3">
              {projects.map((p) => {
                const modules = (p.data as { modules?: unknown } | null)?.modules;
                const until = keepDays && p.deleted_at ? new Date(new Date(p.deleted_at).getTime() + keepDays * DAY_MS).toISOString() : null;
                return (
                  <li key={p.id} className="flex items-center gap-4 rounded-[12px] bg-white border border-brand-bone-300/60 p-3 shadow-card">
                    <ProjectThumb src={p.thumbnail} modules={Array.isArray(modules) ? modules.length : 0} />
                    <div className="flex-1 min-w-0">
                      <h2 className="text-sm font-semibold text-brand-charcoal truncate">{p.name}</h2>
                      <p className="text-xs text-brand-gray">{t("deletedOn", { date: formatPlanDate(p.deleted_at, locale) })}</p>
                      {until && <p className="text-xs text-brand-gray">{t("keptUntil", { date: formatPlanDate(until, locale) })}</p>}
                    </div>
                    <button
                      onClick={() => restore(p)}
                      disabled={busyId !== null}
                      aria-label={`${t("restore")}: ${p.name}`}
                      className="shrink-0 min-h-[44px] rounded-lg border border-brand-olive-300 px-3 text-sm font-semibold text-brand-olive-700 hover:text-brand-olive-900 transition-colors disabled:opacity-50"
                    >
                      {busyId === p.id ? t("restoring") : t("restore")}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <p className="mt-6 text-xs text-brand-gray">{t("planNote")}</p>
      </div>
    </main>
  );
}
