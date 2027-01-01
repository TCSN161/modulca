"use client";

import { useMemo } from "react";
import { useLocale } from "next-intl";
import { useArchitectStore } from "../store";
import { useArchitectText } from "../i18n/useArchitectText";
import { PHASE_DEFINITIONS, PHASE_STATUS_CONFIG } from "../phases";

export default function OverviewDashboard() {
  const tx = useArchitectText();
  const locale = useLocale();
  // Subscribe to raw state only — invoking selector functions in subscribe
  // creates new object references each render, causing infinite re-render
  // loops. Compute derived values in useMemo below.
  const project = useArchitectStore((s) => s.project);
  const setActiveTab = useArchitectStore((s) => s.setActiveTab);

  const phaseProgress = useMemo(() => {
    if (!project) return { completed: 0, total: 8, percentage: 0 };
    const phases = Object.values(project.phases);
    const completed = phases.filter((p) => p.status === "completed").length;
    return { completed, total: phases.length, percentage: Math.round((completed / phases.length) * 100) };
  }, [project]);

  const dfmaProgress = useMemo(() => {
    if (!project) return { checked: 0, total: 0, critical: 0, criticalDone: 0 };
    const items = project.dfmaItems;
    const critical = items.filter((i) => i.critical);
    return {
      checked: items.filter((i) => i.checked).length,
      total: items.length,
      critical: critical.length,
      criticalDone: critical.filter((i) => i.checked).length,
    };
  }, [project]);

  const totalFeeSpent = useMemo(
    () => (project ? Object.values(project.phases).reduce((sum, p) => sum + p.feeSpent, 0) : 0),
    [project]
  );

  const totalHours = useMemo(
    () => (project ? project.timeEntries.reduce((sum, e) => sum + e.hours, 0) : 0),
    [project]
  );

  const coImpact = useMemo(() => {
    if (!project) return { totalCost: 0, totalDays: 0, approved: 0, pending: 0 };
    const approved = project.changeOrders.filter((co) => co.status === "approved");
    const pending = project.changeOrders.filter((co) => co.status === "proposed" || co.status === "assessed");
    return {
      totalCost: approved.reduce((s, co) => s + co.costDelta, 0),
      totalDays: approved.reduce((s, co) => s + co.scheduleDelta, 0),
      approved: approved.length,
      pending: pending.length,
    };
  }, [project]);

  if (!project) return null;

  const totalFee = project.feeSnapshot.totalFee;
  const feeUsedPct = totalFee > 0 ? Math.round((totalFeeSpent / totalFee) * 100) : 0;

  // Find current active phase
  const activePhase = PHASE_DEFINITIONS.find(
    (def) => project.phases[def.id].status === "in-progress"
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-brand-teal-800">{tx(project.projectName)}</h2>
        <p className="text-sm text-gray-500">
          {project.client.name ? tx("Client: {name}", { name: project.client.name }) : tx("No client assigned")}{" "}
          {activePhase && (
            <span className="ml-2 text-brand-teal-600">
              &middot; {tx("Current: {phase}", { phase: tx(activePhase.label) })}
            </span>
          )}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          label={tx("Phase Progress")}
          value={`${phaseProgress.completed}/${phaseProgress.total}`}
          sub={tx("{n}% complete", { n: phaseProgress.percentage })}
          color="teal"
          onClick={() => setActiveTab("phases")}
        />
        <KpiCard
          label={tx("Fee Budget")}
          value={totalFee > 0 ? `\u20AC${totalFee.toLocaleString()}` : tx("Not set")}
          sub={totalFee > 0 ? tx("{n}% spent", { n: feeUsedPct }) : tx("Set total fee in Fees tab")}
          color="amber"
          onClick={() => setActiveTab("fees")}
        />
        <KpiCard
          label={tx("DfMA Checklist")}
          value={`${dfmaProgress.checked}/${dfmaProgress.total}`}
          sub={tx("{done}/{total} critical done", { done: dfmaProgress.criticalDone, total: dfmaProgress.critical })}
          color={dfmaProgress.criticalDone < dfmaProgress.critical ? "red" : "green"}
          onClick={() => setActiveTab("dfma")}
        />
        <KpiCard
          label={tx("Change Orders")}
          value={`${coImpact.approved + coImpact.pending}`}
          sub={coImpact.pending > 0 ? tx("Pending approval: {n}", { n: coImpact.pending }) : coImpact.approved > 0 ? tx("Impact: {cost}", { cost: `\u20AC${coImpact.totalCost.toLocaleString()}` }) : tx("No changes")}
          color={coImpact.pending > 0 ? "amber" : "gray"}
          onClick={() => setActiveTab("changes")}
        />
      </div>

      {/* Phase Pipeline */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h3 className="mb-3 text-xs font-bold text-gray-500 uppercase tracking-wider">
          {tx("Phase Pipeline")}
        </h3>
        <div className="flex items-center gap-1">
          {PHASE_DEFINITIONS.map((def, i) => {
            const phase = project.phases[def.id];
            const cfg = PHASE_STATUS_CONFIG[phase.status];
            return (
              <div key={def.id} className="flex items-center flex-1 min-w-0">
                <button
                  onClick={() => setActiveTab("phases")}
                  className={`flex-1 rounded-lg px-2 py-2 text-center transition-colors ${cfg.bg} hover:opacity-80`}
                  title={`${tx(def.label)} — ${tx(cfg.label)}`}
                >
                  <div className={`text-[11px] font-bold uppercase ${cfg.color}`}>
                    {def.number}
                  </div>
                  <div className="text-[11px] text-gray-600 truncate hidden sm:block">
                    {tx(def.label)}
                  </div>
                </button>
                {i < PHASE_DEFINITIONS.length - 1 && (
                  <div className={`mx-0.5 h-px w-2 ${phase.status === "completed" ? "bg-green-400" : "bg-gray-200"}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {/* Hours Logged */}
        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <div className="text-[11px] font-bold text-gray-400 uppercase">{tx("Hours Logged")}</div>
          <div className="mt-1 text-xl font-bold text-brand-teal-800">{totalHours}h</div>
          <div className="text-[11px] text-gray-400">{tx("Entries: {n}", { n: project.timeEntries.length })}</div>
        </div>

        {/* Milestones */}
        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <div className="text-[11px] font-bold text-gray-400 uppercase">{tx("Milestones")}</div>
          <div className="mt-1 text-xl font-bold text-brand-teal-800">
            {project.milestones.filter((m) => m.completed).length}/{project.milestones.length}
          </div>
          <div className="text-[11px] text-gray-400">
            {project.milestones.find((m) => !m.completed)
              ? tx("Next: {name}", { name: tx(project.milestones.find((m) => !m.completed)!.label) })
              : tx("All complete")}
          </div>
        </div>

        {/* Notes */}
        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <div className="text-[11px] font-bold text-gray-400 uppercase">{tx("Project Notes")}</div>
          <div className="mt-1 text-xl font-bold text-brand-teal-800">{project.notes.length}</div>
          <div className="text-[11px] text-gray-400">
            {tx("Pinned: {n}", { n: project.notes.filter((n) => n.pinned).length })}
          </div>
        </div>
      </div>

      {/* Recent Activity / Pinned Notes */}
      {project.notes.filter((n) => n.pinned).length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h3 className="mb-2 text-xs font-bold text-amber-700 uppercase tracking-wider">
            {tx("Pinned Notes")}
          </h3>
          <div className="space-y-2">
            {project.notes
              .filter((n) => n.pinned)
              .slice(0, 3)
              .map((note) => (
                <div key={note.id} className="text-xs text-amber-800">
                  <span className="text-amber-500">{new Date(note.date).toLocaleDateString(locale)}</span>{" "}
                  &mdash; {note.content}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  color,
  onClick,
}: {
  label: string;
  value: string;
  sub: string;
  color: string;
  onClick?: () => void;
}) {
  const colorMap: Record<string, string> = {
    teal: "border-brand-teal-200 bg-brand-teal-50",
    amber: "border-amber-200 bg-amber-50",
    green: "border-green-200 bg-green-50",
    red: "border-red-200 bg-red-50",
    gray: "border-gray-200 bg-gray-50",
  };
  const textMap: Record<string, string> = {
    teal: "text-brand-teal-800",
    amber: "text-amber-800",
    green: "text-green-800",
    red: "text-red-800",
    gray: "text-gray-800",
  };
  return (
    <button
      onClick={onClick}
      className={`rounded-xl border p-3 text-left transition-all hover:shadow-md ${colorMap[color] ?? colorMap.gray}`}
    >
      <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{label}</div>
      <div className={`mt-1 text-lg font-bold ${textMap[color] ?? textMap.gray}`}>{value}</div>
      <div className="text-[11px] text-gray-500">{sub}</div>
    </button>
  );
}
