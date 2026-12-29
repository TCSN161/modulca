"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useDataText } from "@/i18n/useDataText";
import { cn } from "@/shared/utils/cn";
import { useDesignStore } from "../../store";
import type { MoodboardPin } from "../../store";
import { STYLE_DIRECTIONS } from "../../styles";
import BoardFolders from "./BoardFolders";
import { foldersOf, linkProblem, loadsAsImage, shrinkUpload } from "./boardImages";

const pinId = () => `pin-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const BTN = "inline-flex min-h-[40px] items-center rounded-lg border px-3 text-sm font-medium transition-colors";
const PLAIN = "border-gray-300 text-gray-700 hover:bg-gray-100";

const CURATED = STYLE_DIRECTIONS.flatMap((style) =>
  [...style.moodImages, ...style.renderImages].map((img) => ({ url: img.url, label: `${style.label} — ${img.label}`, styleId: style.id })),
);

type Notice = "badLink" | "pinterestPage" | "badFile" | null;

export default function Moodboard() {
  const pins = useDesignStore((s) => s.moodboardPins);
  const addPin = useDesignStore((s) => s.addMoodboardPin);
  const setPins = useDesignStore((s) => s.reorderMoodboardPins);
  const styleDirection = useDesignStore((s) => s.styleDirection);
  const t = useTranslations("style");
  const d = useDataText();

  // Pin labels are stored in English ("Style — Photo"); translate for display only
  const shownLabel = (label: string) => (label === "Web image" ? t("webImage") : label.split(" — ").map(d).join(" — "));

  const fileInput = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState<string | null>(null);
  /** A new folder is remembered here until its first picture arrives. */
  const [emptyFolders, setEmptyFolders] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState("");
  const [showUrl, setShowUrl] = useState(false);
  const [showCurated, setShowCurated] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [removed, setRemoved] = useState<{ pin: MoodboardPin; at: number } | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const dragged = useRef<string | null>(null);

  const folders = useMemo(() => [...new Set([...foldersOf(pins), ...emptyFolders])], [pins, emptyFolders]);
  const shown = active === null ? pins : pins.filter((p) => p.folder === active);
  const curated = useMemo(
    () => [...CURATED].sort((a, b) => Number(b.styleId === styleDirection) - Number(a.styleId === styleDirection)),
    [styleDirection],
  );

  const add = (imageUrl: string, label: string, source: MoodboardPin["source"]) =>
    addPin({ id: pinId(), imageUrl, label, source, ...(active ? { folder: active } : {}) });

  const addFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setBusy(true);
    setNotice(null);
    for (const file of files) {
      const url = await shrinkUpload(file);
      if (url) add(url, file.name.replace(/\.[^.]+$/, ""), "upload");
      else setNotice("badFile");
    }
    setBusy(false);
  };

  // Ctrl+V with a copied picture, anywhere on the board except in a text field
  const addFilesRef = useRef(addFiles);
  useEffect(() => {
    addFilesRef.current = addFiles;
  });
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const files = Array.from(e.clipboardData?.files ?? []).filter((f) => f.type.startsWith("image/"));
      if (files.length > 0) void addFilesRef.current(files);
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, []);

  const addLink = async () => {
    const url = urlInput.trim();
    if (!url) return;
    const problem = linkProblem(url);
    if (problem) return setNotice(problem === "pinterestPage" ? "pinterestPage" : "badLink");
    setBusy(true);
    const ok = await loadsAsImage(url);
    setBusy(false);
    if (!ok) return setNotice("badLink");
    add(url, "Web image", "url");
    setNotice(null);
    setUrlInput("");
    setShowUrl(false);
  };

  const fillWithStyle = () => {
    for (const img of CURATED) {
      if (img.styleId === styleDirection && !pins.some((p) => p.imageUrl === img.url)) add(img.url, img.label, "curated");
    }
  };

  const remove = (pin: MoodboardPin) => {
    setRemoved({ pin, at: pins.indexOf(pin) });
    setPins(pins.filter((p) => p.id !== pin.id));
    if (pin.folder) setEmptyFolders((f) => [...f, pin.folder!]);
  };
  const undoRemove = () => {
    if (!removed) return;
    const next = [...pins];
    next.splice(removed.at, 0, removed.pin);
    setPins(next);
    setRemoved(null);
  };

  const moveTo = (id: string, folder: string) => {
    const from = pins.find((p) => p.id === id)?.folder;
    if (from) setEmptyFolders((f) => [...f, from]);
    setPins(pins.map((p) => (p.id === id ? { ...p, folder: folder || undefined } : p)));
  };
  const renameFolder = (from: string, to: string) => {
    setPins(pins.map((p) => (p.folder === from ? { ...p, folder: to } : p)));
    setEmptyFolders((f) => [...f.filter((x) => x !== from), to]);
    setActive(to);
  };
  /** The folder goes, its pictures stay on the board. */
  const dissolveFolder = (folder: string) => {
    setPins(pins.map((p) => (p.folder === folder ? { ...p, folder: undefined } : p)));
    setEmptyFolders((f) => f.filter((x) => x !== folder));
    setActive(null);
  };

  const dropOn = (targetId: string) => {
    const from = pins.findIndex((p) => p.id === dragged.current);
    const to = pins.findIndex((p) => p.id === targetId);
    setDragOver(null);
    dragged.current = null;
    if (from === -1 || to === -1 || from === to) return;
    const next = [...pins];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setPins(next);
  };

  return (
    <div
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) e.preventDefault(); }}
      onDrop={(e) => {
        if (e.dataTransfer.files.length === 0) return;
        e.preventDefault();
        void addFiles(Array.from(e.dataTransfer.files));
      }}
    >
      <h2 className="text-lg font-bold text-brand-teal-800">{t("boardTitle")}</h2>
      <p className="mb-3 text-sm text-gray-500">{t("boardText")}</p>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => fileInput.current?.click()} className={cn(BTN, "border-brand-olive-700 bg-brand-olive-700 text-white")}>{t("uploadPhotos")}</button>
        <button type="button" onClick={() => { setShowUrl(!showUrl); setNotice(null); }} aria-expanded={showUrl} className={cn(BTN, PLAIN)}>{t("pasteUrl")}</button>
        <button type="button" onClick={() => setShowCurated(!showCurated)} aria-expanded={showCurated} className={cn(BTN, PLAIN)}>{showCurated ? t("hideLibrary") : t("browseLibrary")}</button>
        {styleDirection && <button type="button" onClick={fillWithStyle} title={t("autoFillTitle")} className={cn(BTN, PLAIN)}>{t("autoFill")}</button>}
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          multiple
          aria-label={t("uploadPhotos")}
          className="hidden"
          onChange={(e) => {
            void addFiles(Array.from(e.target.files ?? []));
            e.target.value = ""; // the same file can be chosen again
          }}
        />
      </div>

      {showUrl && (
        <form className="mb-4" onSubmit={(e) => { e.preventDefault(); void addLink(); }}>
          <div className="flex items-center gap-2">
            <input type="url" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} aria-label={t("pasteUrl")} placeholder="https://example.com/image.jpg" className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-gray-300 px-3 text-base sm:text-sm" />
            <button type="submit" disabled={busy} className="btn-primary min-h-[44px] px-4 text-sm">{t("add")}</button>
          </div>
          <p className="mt-2 text-xs text-gray-500">{t("linkHelp")}</p>
        </form>
      )}

      <div role="status">
        {busy && <p className="mb-3 text-sm text-gray-600">{t("working")}</p>}
        {notice && <p className="mb-3 rounded-lg bg-brand-amber-50 p-3 text-sm text-brand-charcoal">{t(`problem_${notice}`)}</p>}
        {removed && (
          <p className="mb-3 flex items-center gap-3 text-sm text-gray-600">
            {t("removed")}
            <button type="button" onClick={undoRemove} className="min-h-[40px] font-semibold text-brand-olive-700 underline">{t("undoRemove")}</button>
          </p>
        )}
      </div>

      <BoardFolders
        folders={folders}
        active={active}
        total={pins.length}
        countOf={(f) => pins.filter((p) => p.folder === f).length}
        onOpen={setActive}
        onCreate={(name) => { setEmptyFolders((f) => [...f, name]); setActive(name); }}
        onRename={renameFolder}
        onDissolve={dissolveFolder}
      />

      {showCurated && (
        <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">{t("curatedTitle")}</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {curated.map((img) => {
              const have = pins.some((p) => p.imageUrl === img.url);
              return (
                <button key={img.url} type="button" onClick={() => add(img.url, img.label, "curated")} disabled={have} className={cn("overflow-hidden rounded-lg border bg-white text-left", have ? "border-green-300 opacity-60" : "border-gray-200 hover:border-brand-olive-700")}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  <span className="block px-2 py-1.5 text-xs text-gray-700">{have ? t("added") : shownLabel(img.label)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {shown.length === 0 ? (
        <button type="button" onClick={() => fileInput.current?.click()} className="flex min-h-[220px] w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center hover:border-brand-olive-700">
          <span className="text-sm font-medium text-gray-700">{active ? t("emptyFolder") : t("startBoard")}</span>
          <span className="mt-1 text-xs text-gray-500">{t("startBoardText")}</span>
        </button>
      ) : (
        <ul className="columns-2 gap-3 lg:columns-3" data-testid="board-pictures">
          {shown.map((pin) => (
            <li
              key={pin.id}
              draggable
              onDragStart={() => { dragged.current = pin.id; }}
              onDragOver={(e) => { e.preventDefault(); if (dragged.current && dragged.current !== pin.id) setDragOver(pin.id); }}
              onDrop={() => dropOn(pin.id)}
              onDragEnd={() => { dragged.current = null; setDragOver(null); }}
              className={cn("relative mb-3 break-inside-avoid overflow-hidden rounded-lg border bg-white", dragOver === pin.id ? "border-brand-amber-500 ring-2 ring-brand-amber-200" : "border-gray-200")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pin.imageUrl} alt={shownLabel(pin.label)} className="block min-h-[60px] w-full bg-gray-100" />
              <button type="button" onClick={() => remove(pin)} aria-label={`${t("removePicture")}: ${shownLabel(pin.label)}`} className="absolute right-1.5 top-1.5 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-lg text-white hover:bg-red-600">
                <span aria-hidden="true">×</span>
              </button>
              <div className="p-2">
                <p className="truncate text-xs text-gray-700">{shownLabel(pin.label)}</p>
                {folders.length > 0 && (
                  <select value={pin.folder ?? ""} onChange={(e) => moveTo(pin.id, e.target.value)} aria-label={`${t("moveToFolder")}: ${shownLabel(pin.label)}`} className="mt-1 min-h-[40px] w-full rounded-md border border-gray-200 bg-white px-2 text-xs text-gray-700">
                    <option value="">{t("noFolder")}</option>
                    {folders.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-center text-xs text-gray-500">{t("pins", { count: pins.length })}</p>
    </div>
  );
}
