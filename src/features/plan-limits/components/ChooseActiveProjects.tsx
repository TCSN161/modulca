"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useAuthStore } from "@/features/auth/store";
import { getTierConfig } from "@/features/auth/types";
import { useAuthReady } from "@/features/design/hooks/useAuthReady";
import { defaultActivePick, saveActiveProjects } from "../client";
import { formatPlanDate, usePlanProjects } from "../usePlanProjects";
import { ProjectThumb } from "./ProjectThumb";

/**
 * "Alege proiectele active" (5.14): tick up to the plan limit, save once per cooldown (30 days), default = what is
 * active now (most recent). Before a downgrade (`?before=1`, promo / bonus ending) the limit is Explorer's and the
 * default comes from the `lockedOnExplorer` preview. With enforcement off the page says there is nothing to choose.
 */
export function ChooseActiveProjects({ beforeDowngrade = false }: { beforeDowngrade?: boolean }) {
  const t = useTranslations("plan");
  const locale = useLocale();
  const authReady = useAuthReady();
  const { userId } = useAuthStore();
  const { plan, setPlan, active, loaded } = usePlanProjects(authReady && !!userId);

  const max = plan ? (beforeDowngrade ? plan.explorerMaxProjects : plan.maxProjects) : 0;
  const tierLabel = getTierConfig((beforeDowngrade ? "free" : plan?.effectiveTier ?? "free") as Parameters<typeof getTierConfig>[0]).label;
  const [picked, setPicked] = useState<string[] | null>(null);
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (plan && picked === null) setPicked(defaultActivePick(plan.projects, max, beforeDowngrade ? "explorer" : "current"));
  }, [plan, picked, max, beforeDowngrade]);

  const sorted = useMemo(
    () => [...(plan?.projects ?? [])].sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "")),
    [plan],
  );
  const sel = new Set(picked ?? []);
  const cooldownDate = plan && !plan.swap.available ? formatPlanDate(plan.swap.nextSwapAt, locale) : "";
  const blocked = !!cooldownDate;
  const needsChoice = !!plan && max !== -1 && plan.projects.length > max;

  const toggle = (id: string) => {
    setStatus(null);
    setPicked((prev) => {
      const cur = prev ?? [];
      if (cur.includes(id)) return cur.filter((x) => x !== id);
      if (max !== -1 && cur.length >= max) {
        setStatus({ kind: "error", text: t("choose.tooMany", { max }) });
        return cur;
      }
      return [...cur, id];
    });
  };

  const save = async () => {
    if (!picked || picked.length === 0) {
      setStatus({ kind: "error", text: t("choose.empty") });
      return;
    }
    setSaving(true);
    setStatus(null);
    // Priority order = most recent first among the picked ones.
    const order = sorted.filter((p) => sel.has(p.id)).map((p) => p.id);
    const r = await saveActiveProjects(order);
    setSaving(false);
    if (r.ok) {
      setPlan(r.data);
      setStatus({ kind: "ok", text: t("choose.saved") });
    } else if (r.error === "cooldown") {
      setStatus({ kind: "error", text: t("choose.cooldown", { date: formatPlanDate(r.nextSwapAt, locale) }) });
    } else if (r.error === "too_many") {
      setStatus({ kind: "error", text: t("choose.tooMany", { max }) });
    } else if (r.error === "empty") {
      setStatus({ kind: "error", text: t("choose.empty") });
    } else {
      setStatus({ kind: "error", text: t("choose.error") });
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-brand-bone-100">
      <div className="max-w-2xl w-full mx-auto py-8 px-4 md:px-6">
        <Link href="/dashboard" className="text-xs font-semibold text-brand-olive-700 hover:text-brand-olive-900">
          {t("choose.back")}
        </Link>

        {!authReady || (!!userId && !loaded) || (active && picked === null) ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-olive-700 border-t-transparent" />
          </div>
        ) : !active || !plan ? (
          <p className="mt-8 rounded-[12px] bg-white border border-brand-bone-300/60 p-5 text-sm text-brand-gray" data-testid="choose-nothing">
            {t("choose.nothingToChoose")}
          </p>
        ) : max === -1 ? (
          <p className="mt-8 rounded-[12px] bg-white border border-brand-bone-300/60 p-5 text-sm text-brand-gray">{t("choose.unlimited")}</p>
        ) : (
          <>
            <p className="label-caps mt-6 mb-1">{tierLabel}</p>
            <h1 className="text-2xl font-bold text-brand-charcoal tracking-heading">{t("choose.title", { max })}</h1>
            <p className="mt-2 text-sm text-brand-gray">{beforeDowngrade ? t("choose.preDowngradeIntro") : t("choose.intro")}</p>
            {!needsChoice && <p className="mt-2 text-xs text-brand-gray">{t("choose.nothingToChoose")}</p>}

            <div className="mt-5 flex items-center justify-between">
              <span className="text-sm font-bold text-brand-charcoal" data-testid="choose-counter">
                {t("choose.counter", { n: sel.size, max })}
              </span>
              {blocked && <span className="text-xs text-amber-700">{t("choose.cooldown", { date: cooldownDate })}</span>}
            </div>

            <ul className="mt-3 space-y-2">
              {sorted.map((p) => {
                const on = sel.has(p.id);
                const wouldLock = !on;
                return (
                  <li key={p.id}>
                    <label
                      className={`flex items-center gap-4 rounded-[12px] border p-3 transition-all ${
                        on ? "bg-white border-brand-olive-400 shadow-card" : "bg-brand-bone-100 border-brand-bone-300/60"
                      } ${blocked ? "cursor-not-allowed" : "cursor-pointer hover:border-brand-olive-300"}`}
                    >
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-brand-olive-700"
                        checked={on}
                        disabled={blocked}
                        onChange={() => toggle(p.id)}
                      />
                      <ProjectThumb src={p.thumbnail} modules={2} locked={wouldLock} size="h-12 w-12" />
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-semibold text-brand-charcoal truncate">{p.name}</span>
                        <span className="block text-[11px] text-brand-gray">
                          {t("choose.updated", { date: formatPlanDate(p.updatedAt, locale) })}
                          {wouldLock && needsChoice ? ` · ${t("choose.lockedNow")}` : ""}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>

            <p className="mt-4 text-xs text-brand-gray">{t("choose.cooldownRule", { days: plan.swap.cooldownDays })}</p>

            {status && (
              <p role={status.kind === "error" ? "alert" : "status"} className={`mt-3 text-sm ${status.kind === "error" ? "text-red-600" : "text-green-700"}`}>
                {status.text}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                onClick={save}
                disabled={saving || blocked || sel.size === 0}
                className="text-sm font-bold text-white bg-brand-olive-700 hover:bg-brand-olive-800 rounded-lg px-4 py-2 transition-colors disabled:opacity-50"
              >
                {saving ? t("choose.saving") : t("choose.save")}
              </button>
              <Link href="/pricing" className="text-sm font-bold text-brand-olive-700 hover:text-brand-olive-900">
                {t("locked.seePlans")} →
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
