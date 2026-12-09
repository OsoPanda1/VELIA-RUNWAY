import { useCallback, useEffect, useState } from "react";
import type { ModelRow } from "@/lib/models";

export type ShortlistEntry = Pick<ModelRow, "id" | "stage_name" | "city" | "level" | "rate_from" | "specialties">;

const STORAGE_KEY = "velia-runway-shortlist-v1";
const CHANGE_EVENT = "velia-runway-shortlist-change";
let inMemoryEntries: ShortlistEntry[] = [];
let storageFallback = false;

function readEntries(): ShortlistEntry[] {
  if (typeof window === "undefined") return inMemoryEntries;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // If writes previously failed (for example, storage quota/privacy settings),
      // preserve the current-session fallback instead of erasing it on every read.
      if (!storageFallback) inMemoryEntries = [];
      return inMemoryEntries;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return inMemoryEntries;
    const entries = parsed.filter((item): item is ShortlistEntry =>
      !!item && typeof item === "object" &&
      typeof item.id === "string" &&
      typeof item.stage_name === "string" &&
      typeof item.level === "string" &&
      Array.isArray(item.specialties)
    );
    inMemoryEntries = entries;
    return entries;
  } catch {
    return inMemoryEntries;
  }
}

function persist(entries: ShortlistEntry[]) {
  inMemoryEntries = entries;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    storageFallback = false;
  } catch {
    // Keep the current-session shortlist in memory if browser storage is blocked.
    storageFallback = true;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function csvCell(value: unknown): string {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return `"${text.replace(/"/g, '""')}"`;
}

export function useShortlist() {
  const [items, setItems] = useState<ShortlistEntry[]>([]);

  useEffect(() => {
    const sync = () => setItems(readEntries());
    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggle = useCallback((model: ShortlistEntry) => {
    const current = readEntries();
    const exists = current.some((item) => item.id === model.id);
    persist(exists ? current.filter((item) => item.id !== model.id) : [...current, model]);
    setItems(readEntries());
  }, []);

  const remove = useCallback((id: string) => {
    persist(readEntries().filter((item) => item.id !== id));
    setItems(readEntries());
  }, []);

  const clear = useCallback(() => {
    persist([]);
    setItems([]);
  }, []);

  const exportCsv = useCallback(() => {
    if (typeof window === "undefined" || items.length === 0) return;
    const rows = [
      ["Nombre artístico", "Ciudad", "Nivel", "Especialidades", "Tarifa desde (MXN)", "ID de perfil"],
      ...items.map((item) => [
        item.stage_name,
        item.city ?? "",
        item.level,
        item.specialties.join(" | "),
        item.rate_from ?? "",
        item.id,
      ]),
    ];
    const csv = "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "velia-runway-shortlist.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [items]);

  return { items, toggle, remove, clear, exportCsv };
}
