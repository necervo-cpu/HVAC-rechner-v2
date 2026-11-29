import { beforeEach, describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MODULES } from '../modules/registry';
import {
  RECENT_LIMIT,
  RECENT_STORAGE_KEY,
  loadRecent,
  pushRecent,
  useRecentCalculators,
} from './useRecentCalculators';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Minimal-Ersatz für renderHook: rendert den Hook in einen Wegwerf-Container. */
function renderHook<T>(hook: () => T) {
  const result = { current: undefined as unknown as T };
  function Probe() {
    result.current = hook();
    return null;
  }
  const root = createRoot(document.createElement('div'));
  act(() => root.render(<Probe />));
  return { result };
}

const [a, b, c, d, e] = MODULES.map((m) => m.id);

describe('useRecentCalculators', () => {
  beforeEach(() => localStorage.clear());

  it('pushRecent: neuester zuerst, ohne Duplikate, höchstens 4', () => {
    expect(pushRecent([a, b], c)).toEqual([c, a, b]);
    expect(pushRecent([a, b, c], b)).toEqual([b, a, c]);
    expect(pushRecent([a, b, c, d], e)).toEqual([e, a, b, c]);
    expect(RECENT_LIMIT).toBe(4);
  });

  it('speichert und lädt über den Hook', () => {
    const { result } = renderHook(() => useRecentCalculators());
    act(() => result.current.recordRecent(a));
    act(() => result.current.recordRecent(b));
    act(() => result.current.recordRecent(a));
    expect(result.current.recent).toEqual([a, b]);
    expect(loadRecent()).toEqual([a, b]);
  });

  it('filtert unbekannte IDs und Nicht-Strings heraus', () => {
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify([a, 'geloescht', 42, a, b]));
    expect(loadRecent()).toEqual([a, b]);
  });

  it('übersteht korruptes localStorage', () => {
    localStorage.setItem(RECENT_STORAGE_KEY, '{kaputt');
    expect(loadRecent()).toEqual([]);
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify({ nicht: 'array' }));
    expect(loadRecent()).toEqual([]);
    const { result } = renderHook(() => useRecentCalculators());
    expect(result.current.recent).toEqual([]);
  });
});
