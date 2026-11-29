/** Reine Logik der Favoriten (ohne React, testbar). */

export const FAVORITES_STORAGE_KEY = 'hvac-favorites-v1';

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function getStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** Übernimmt nur Strings, ohne Duplikate, in der gespeicherten Reihenfolge. */
export function sanitizeFavorites(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item === 'string' && item.length > 0) seen.add(item);
  }
  return [...seen];
}

export function loadFavorites(storage: StorageLike | null = getStorage()): string[] {
  if (!storage) return [];
  try {
    const text = storage.getItem(FAVORITES_STORAGE_KEY);
    return text ? sanitizeFavorites(JSON.parse(text)) : [];
  } catch {
    return [];
  }
}

/** Gibt `false` zurück, wenn der Speicher nicht verfügbar oder voll ist. */
export function saveFavorites(
  favorites: readonly string[],
  storage: StorageLike | null = getStorage()
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    return true;
  } catch {
    return false;
  }
}

/** Fügt hinten an oder entfernt, wenn schon vorhanden. */
export function toggleInList(favorites: readonly string[], id: string): string[] {
  return favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
}
