import { useCallback, useState } from 'react';
import { MODULES } from '../modules/registry';

export const RECENT_STORAGE_KEY = 'hvac-recent-v1';
export const RECENT_LIMIT = 4;

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function getStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** Nur Strings, nur vorhandene Rechner, ohne Duplikate, höchstens RECENT_LIMIT. */
export function sanitizeRecent(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set<string>(MODULES.map((m) => m.id));
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && valid.has(item) && !result.includes(item)) {
      result.push(item);
    }
  }
  return result.slice(0, RECENT_LIMIT);
}

export function loadRecent(storage: StorageLike | null = getStorage()): string[] {
  if (!storage) return [];
  try {
    const text = storage.getItem(RECENT_STORAGE_KEY);
    return text ? sanitizeRecent(JSON.parse(text)) : [];
  } catch {
    return [];
  }
}

/** Neuesten Eintrag nach vorn, Duplikat entfernen, auf RECENT_LIMIT kürzen. */
export function pushRecent(list: readonly string[], id: string): string[] {
  return [id, ...list.filter((x) => x !== id)].slice(0, RECENT_LIMIT);
}

function saveRecent(list: readonly string[], storage: StorageLike | null = getStorage()): void {
  if (!storage) return;
  try {
    storage.setItem(RECENT_STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* Speicher voll oder gesperrt: Verlauf ist nur Komfort */
  }
}

/** Zuletzt geöffnete Rechner (neuester zuerst), dauerhaft in localStorage. */
export function useRecentCalculators() {
  const [recent, setRecent] = useState<string[]>(() => loadRecent());

  const recordRecent = useCallback((id: string) => {
    // Immer gegen den gespeicherten Stand rechnen, damit mehrere Instanzen konsistent bleiben
    const next = pushRecent(loadRecent(), id);
    saveRecent(next);
    setRecent(next);
  }, []);

  return { recent, recordRecent };
}
