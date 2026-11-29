/** Beleuchtungsstärke und Leuchtenzahl (Wirkungsgradverfahren). Reine Rechenlogik. */

export interface LightingResult {
  /** Erforderliche Leuchtenzahl (aufgerundet, mindestens 1) */
  count: number;
  /** Rechnerischer Bedarf vor dem Aufrunden */
  exactCount: number;
  /** Erreichte Beleuchtungsstärke mit der gerundeten Leuchtenzahl (lx) */
  achievedLux: number;
  /** Erforderlicher Gesamt-Lampenlichtstrom (lm) */
  requiredLumen: number;
}

export function calculateLighting(
  areaM2: number,
  targetLux: number,
  lumenPerLuminaire: number,
  factor: number
): LightingResult {
  if (!Number.isFinite(areaM2) || areaM2 <= 0)
    throw new Error('Raumfläche muss größer als 0 m² sein.');
  if (!Number.isFinite(targetLux) || targetLux <= 0)
    throw new Error('Beleuchtungsstärke muss größer als 0 lx sein.');
  if (!Number.isFinite(lumenPerLuminaire) || lumenPerLuminaire <= 0)
    throw new Error('Lichtstrom muss größer als 0 lm sein.');
  if (!Number.isFinite(factor) || factor <= 0 || factor > 1)
    throw new Error('Faktor muss zwischen 0 und 1 liegen.');
  const requiredLumen = (targetLux * areaM2) / factor;
  const exactCount = requiredLumen / lumenPerLuminaire;
  const count = Math.max(1, Math.ceil(exactCount - 1e-9));
  return {
    count,
    exactCount,
    achievedLux: (count * lumenPerLuminaire * factor) / areaM2,
    requiredLumen,
  };
}
