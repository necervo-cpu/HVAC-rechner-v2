/** Rohr-Wasserinhalt. Reine Rechenlogik. */

export function litersPerMeter(innerMm: number): number {
  if (!Number.isFinite(innerMm) || innerMm <= 0)
    throw new Error('Innendurchmesser muss größer als 0 mm sein.');
  return (Math.PI / 4) * (innerMm / 1000) ** 2 * 1000;
}

export interface PipeVolumeResult {
  litersPerMeter: number;
  totalLiters: number;
}

export function calculatePipeVolume(innerMm: number, lengthM: number): PipeVolumeResult {
  if (!Number.isFinite(lengthM) || lengthM <= 0)
    throw new Error('Rohrlänge muss größer als 0 m sein.');
  const lpm = litersPerMeter(innerMm);
  return { litersPerMeter: lpm, totalLiters: lpm * lengthM };
}
