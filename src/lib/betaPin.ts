/**
 * PIN-Prüfung für BETA-Rechner (nur Sichtbarkeits-Sperre, kein echter Zugriffsschutz).
 * Im Code steht nur Salt und Hash der PIN, nie die PIN selbst.
 * Hash erzeugen: `node scripts/beta-pin-hash.mjs` (fragt die PIN verdeckt ab).
 */

/** Salt für den Hash. Muss mit `scripts/beta-pin-hash.mjs` übereinstimmen. */
export const BETA_PIN_SALT = 'hvacr-beta-v1';

/**
 * SHA-256 (Hex) aus Salt + PIN. Leer = noch keine PIN gesetzt, dann lässt sich nichts freischalten.
 * Wert aus `node scripts/beta-pin-hash.mjs` hier einsetzen.
 */
export const BETA_PIN_HASH = 'fa5488127518eaeb6cd38cac51b12293c313628a525f678e5534d646296dcf17';

/** Mindestlänge der PIN, damit sie sich nicht in Sekunden durchprobieren lässt. */
export const BETA_PIN_MIN_LENGTH = 6;

export function isWebCryptoAvailable(): boolean {
  return typeof globalThis.crypto?.subtle?.digest === 'function';
}

export async function hashPin(pin: string, salt: string = BETA_PIN_SALT): Promise<string> {
  if (!isWebCryptoAvailable()) {
    throw new Error('Web Crypto API nicht verfügbar.');
  }
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Vergleich ohne frühen Abbruch bei der ersten Abweichung. */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verifyPin(pin: string, expectedHash: string = BETA_PIN_HASH): Promise<boolean> {
  if (!expectedHash || pin.length < BETA_PIN_MIN_LENGTH || !isWebCryptoAvailable()) return false;
  try {
    return safeEqual(await hashPin(pin), expectedHash);
  } catch {
    return false;
  }
}
