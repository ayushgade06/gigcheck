"use client";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { DICT, type Lang, type TKey } from "@/lib/i18n.ts";

const KEY = "gc.lang";
const EVT = "gc-lang";
// In-memory copy so the toggle still works when storage is blocked (private mode).
let current: Lang | null = null;

function read(): Lang {
  if (current) return current;
  try {
    current = localStorage.getItem(KEY) === "zh" ? "zh" : "en";
  } catch {
    current = "en";
  }
  return current;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  return () => window.removeEventListener(EVT, cb);
}

export function setLang(l: Lang) {
  current = l;
  try {
    localStorage.setItem(KEY, l);
  } catch {
    /* storage unavailable: keep the in-memory choice */
  }
  window.dispatchEvent(new Event(EVT));
}

/** Current UI language, persisted when possible and mirrored to <html lang>. */
export function useLang() {
  const lang = useSyncExternalStore(subscribe, read, () => "en" as Lang);
  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-Hant-HK" : "en";
  }, [lang]);
  const t = useCallback((k: TKey) => DICT[lang][k], [lang]);
  return { lang, t };
}
