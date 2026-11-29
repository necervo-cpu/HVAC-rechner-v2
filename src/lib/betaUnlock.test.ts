import { beforeEach, describe, expect, it, vi } from 'vitest';
import { webcrypto } from 'node:crypto';
import { hashPin, isWebCryptoAvailable, verifyPin } from './betaPin';
import {
  LOCKOUT_MS,
  MAX_FAILS,
  UNLOCK_TTL_MS,
  isBetaUnlocked,
  lockBeta,
  lockoutSecondsLeft,
  recordFailedAttempt,
  unlockBeta,
} from './betaUnlock';

beforeEach(() => {
  window.localStorage.clear();
  vi.stubGlobal('crypto', webcrypto);
});

describe('betaPin', () => {
  it('liefert für gleiche PIN denselben Hash und für andere PIN einen anderen', async () => {
    expect(await hashPin('abc12345')).toBe(await hashPin('abc12345'));
    expect(await hashPin('abc12345')).not.toBe(await hashPin('abc12346'));
    expect(await hashPin('abc12345')).toMatch(/^[0-9a-f]{64}$/);
  });

  it('akzeptiert nur die richtige PIN', async () => {
    const hash = await hashPin('richtig-1');
    expect(await verifyPin('richtig-1', hash)).toBe(true);
    expect(await verifyPin('falsch-12', hash)).toBe(false);
  });

  it('lehnt alles ab, solange kein Hash gesetzt ist oder die PIN zu kurz ist', async () => {
    expect(await verifyPin('irgendwas', '')).toBe(false);
    const hash = await hashPin('kurz');
    expect(await verifyPin('kurz', hash)).toBe(false);
  });

  it('fängt fehlende Web Crypto API (HTTP im LAN) sauber ab', async () => {
    const hash = await hashPin('richtig-1');
    vi.stubGlobal('crypto', {});
    expect(isWebCryptoAvailable()).toBe(false);
    expect(await verifyPin('richtig-1', hash)).toBe(false);
  });
});

describe('betaUnlock', () => {
  it('ist standardmäßig gesperrt', () => {
    expect(isBetaUnlocked()).toBe(false);
  });

  it('schaltet frei und läuft nach 24 Stunden ab', () => {
    const t0 = 1_000_000;
    unlockBeta(t0);
    expect(isBetaUnlocked(t0 + 1000)).toBe(true);
    expect(isBetaUnlocked(t0 + UNLOCK_TTL_MS + 1)).toBe(false);
  });

  it('sperrt wieder über lockBeta', () => {
    unlockBeta();
    expect(isBetaUnlocked()).toBe(true);
    lockBeta();
    expect(isBetaUnlocked()).toBe(false);
  });

  it('sperrt die Eingabe nach zu vielen Fehlversuchen kurz', () => {
    const t0 = 5_000_000;
    for (let i = 0; i < MAX_FAILS - 1; i++) recordFailedAttempt(t0);
    expect(lockoutSecondsLeft(t0)).toBe(0);
    recordFailedAttempt(t0);
    expect(lockoutSecondsLeft(t0)).toBe(LOCKOUT_MS / 1000);
    expect(lockoutSecondsLeft(t0 + LOCKOUT_MS + 1)).toBe(0);
  });

  it('setzt die Fehlversuche nach erfolgreicher Freischaltung zurück', () => {
    const t0 = 7_000_000;
    for (let i = 0; i < MAX_FAILS; i++) recordFailedAttempt(t0);
    unlockBeta(t0 + LOCKOUT_MS + 1);
    expect(lockoutSecondsLeft(t0 + LOCKOUT_MS + 1)).toBe(0);
  });
});
