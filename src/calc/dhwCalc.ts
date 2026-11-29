/** Warmwasser: nutzbare Mischwassermenge eines Speichers. Reine Rechenlogik. */

export const SHOWER_LITERS = 40;

export interface DhwResult {
  mixedLiters: number;
  showers: number;
}

export function calculateDhw(
  volumeL: number,
  storageC: number,
  coldC: number,
  tapC: number
): DhwResult {
  if (!Number.isFinite(volumeL) || volumeL <= 0)
    throw new Error('Speichervolumen muss größer als 0 l sein.');
  if (![storageC, coldC, tapC].every(Number.isFinite)) throw new Error('Temperaturen ungültig.');
  if (!(tapC > coldC)) throw new Error('Zapftemperatur muss über der Kaltwassertemperatur liegen.');
  if (!(storageC >= tapC))
    throw new Error('Speichertemperatur muss mindestens der Zapftemperatur entsprechen.');

  const mixedLiters = (volumeL * (storageC - coldC)) / (tapC - coldC);
  return { mixedLiters, showers: Math.floor(mixedLiters / SHOWER_LITERS + 1e-9) };
}
