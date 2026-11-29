import { describe, expect, it } from 'vitest';
import {
  FAVORITES_STORAGE_KEY,
  loadFavorites,
  sanitizeFavorites,
  saveFavorites,
  toggleInList,
} from './favorites';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k: string) => (k in data ? data[k] : null),
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
  };
}

describe('Favoriten-Logik', () => {
  it('toggleInList fügt hinten an und entfernt wieder', () => {
    expect(toggleInList([], 'cable')).toEqual(['cable']);
    expect(toggleInList(['cable'], 'mag')).toEqual(['cable', 'mag']);
    expect(toggleInList(['cable', 'mag'], 'cable')).toEqual(['mag']);
  });

  it('sanitizeFavorites verträgt Müll und entfernt Duplikate', () => {
    expect(sanitizeFavorites(undefined)).toEqual([]);
    expect(sanitizeFavorites('x')).toEqual([]);
    expect(sanitizeFavorites({ a: 1 })).toEqual([]);
    expect(sanitizeFavorites(['a', 3, null, '', 'b', 'a'])).toEqual(['a', 'b']);
  });

  it('speichern und laden: Rundlauf', () => {
    const s = memoryStorage();
    expect(saveFavorites(['cable', 'mag'], s)).toBe(true);
    expect(JSON.parse(s.data[FAVORITES_STORAGE_KEY])).toEqual(['cable', 'mag']);
    expect(loadFavorites(s)).toEqual(['cable', 'mag']);
  });

  it('kaputter oder fehlender Speicher fällt auf [] zurück', () => {
    expect(loadFavorites(null)).toEqual([]);
    expect(loadFavorites(memoryStorage())).toEqual([]);
    expect(loadFavorites(memoryStorage({ [FAVORITES_STORAGE_KEY]: '{kaputt' }))).toEqual([]);
    expect(loadFavorites(memoryStorage({ [FAVORITES_STORAGE_KEY]: '{"a":1}' }))).toEqual([]);
    expect(saveFavorites(['a'], null)).toBe(false);
  });

  it('voller Speicher meldet false statt zu werfen', () => {
    const full = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(saveFavorites(['a'], full)).toBe(false);
  });
});
