"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/utils/cn";

const CHIP = "inline-flex min-h-[40px] items-center rounded-full border px-4 text-sm font-medium transition-colors";

interface Props {
  folders: string[];
  /** null = all pictures */
  active: string | null;
  total: number;
  countOf: (folder: string) => number;
  onOpen: (folder: string | null) => void;
  onCreate: (name: string) => void;
  onRename: (from: string, to: string) => void;
  onDissolve: (folder: string) => void;
}

/** Folder row of the inspiration board: all pictures, one chip per folder, new folder. */
export default function BoardFolders({ folders, active, total, countOf, onOpen, onCreate, onRename, onDissolve }: Props) {
  const t = useTranslations("style");
  const [editing, setEditing] = useState<"new" | "rename" | null>(null);
  const [name, setName] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim().slice(0, 40);
    if (!clean) return;
    if (editing === "rename" && active) onRename(active, clean);
    else onCreate(clean);
    setEditing(null);
    setName("");
  };

  return (
    <div className="mb-4">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("folders")}>
        {[null, ...folders].map((f) => (
          <button
            key={f ?? "*all"}
            type="button"
            aria-pressed={active === f}
            onClick={() => onOpen(f)}
            className={cn(CHIP, active === f ? "border-brand-olive-700 bg-brand-olive-700 text-white" : "border-brand-bone-300 bg-white text-brand-charcoal hover:border-brand-olive-700")}
          >
            {f ?? t("allPictures")} ({f === null ? total : countOf(f)})
          </button>
        ))}
        <button type="button" onClick={() => { setEditing("new"); setName(""); }} className={cn(CHIP, "border-dashed border-brand-olive-700 text-brand-olive-700")}>
          + {t("newFolder")}
        </button>
      </div>
      {active && !editing && (
        <div className="mt-1 flex flex-wrap gap-x-4 text-sm">
          <button type="button" className="min-h-[40px] text-brand-olive-700 underline" onClick={() => { setEditing("rename"); setName(active); }}>{t("renameFolder")}</button>
          <button type="button" className="min-h-[40px] text-brand-olive-700 underline" onClick={() => onDissolve(active)}>{t("removeFolder")}</button>
        </div>
      )}
      {editing && (
        <form onSubmit={submit} className="mt-3 flex flex-wrap items-center gap-2">
          <input
            autoFocus
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            aria-label={t("folderName")}
            placeholder={t("folderExample")}
            className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-gray-300 px-3 text-base sm:max-w-xs sm:text-sm"
          />
          <button type="submit" className="btn-primary min-h-[44px] px-4 text-sm">{t("saveFolder")}</button>
          <button type="button" onClick={() => setEditing(null)} className="min-h-[44px] px-3 text-sm text-brand-gray">{t("cancelFolder")}</button>
        </form>
      )}
    </div>
  );
}
