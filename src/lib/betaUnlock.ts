/**
 * Freischaltung der BETA-Rechner auf diesem Gerät.
 * Gespeichert wird nur der Ablaufzeitpunkt in localStorage (Zugriff immer in try/catch).
 */

const UNLOCK_KEY = 'hvac-beta-unlock';
const FAIL_KEY = 'hvac-beta-fails';
const CHANGE_EVENT = 'hvac-beta-unlock-change';

/** Freischaltung gilt 24 Stunden, danach sind BETA-Rechner wieder unsichtbar. */
export const UNLOCK_TTL_MS = 24 * 60 * 60 * 1000;
/** Nach so vielen Fehlversuchen wird kurz gesperrt. */
export const MAX_FAILS = 5;
export const LOCKOUT_MS = 60 * 1000;

function readNumber(key: string): number {
  try {
    const raw = window.localStorage.getItem(key);
    const n = raw === null ? 0 : Number(raw);
    return Number.isFinite(n) ? n : 0;
  } catch {
    return 0;
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* Speicher gesperrt: Freischaltung gilt dann nur bis zum Neuladen nicht */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function isBetaUnlocked(now: number = Date.now()): boolean {
  return readNumber(UNLOCK_KEY) > now;
}

export function unlockBeta(now: number = Date.now()): void {
  write(FAIL_KEY, null);
  write(UNLOCK_KEY, String(now + UNLOCK_TTL_MS));
}

export function lockBeta(): void {
  write(UNLOCK_KEY, null);
}

/** Merkt einen Fehlversuch. Ab `MAX_FAILS` läuft eine Sperrfrist von `LOCKOUT_MS`. */
export function recordFailedAttempt(now: number = Date.now()): void {
  const state = readFails();
  const lockedUntil = state.lockedUntil > now ? state.lockedUntil : 0;
  const count = lockedUntil > 0 ? state.count : state.count + 1;
  const nextLock = count >= MAX_FAILS ? now + LOCKOUT_MS : 0;
  write(FAIL_KEY, JSON.stringify({ count: nextLock ? 0 : count, lockedUntil: nextLock }));
}

function readFails(): { count: number; lockedUntil: number } {
  try {
    const raw = window.localStorage.getItem(FAIL_KEY);
    if (!raw) return { count: 0, lockedUntil: 0 };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return { count: 0, lockedUntil: 0 };
    const obj = parsed as { count?: unknown; lockedUntil?: unknown };
    return {
      count: typeof obj.count === 'number' && Number.isFinite(obj.count) ? obj.count : 0,
      lockedUntil:
        typeof obj.lockedUntil === 'number' && Number.isFinite(obj.lockedUntil)
          ? obj.lockedUntil
          : 0,
    };
  } catch {
    return { count: 0, lockedUntil: 0 };
  }
}

/** Verbleibende Sperrzeit in Sekunden, 0 wenn Eingabe erlaubt ist. */
export function lockoutSecondsLeft(now: number = Date.now()): number {
  const { lockedUntil } = readFails();
  return lockedUntil > now ? Math.ceil((lockedUntil - now) / 1000) : 0;
}

/** Für `useSyncExternalStore`: meldet Änderungen im selben und in anderen Tabs. */
export function subscribeBetaUnlock(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}
