/** Fußbodenheizung: Rohrlänge und Heizkreise. Reine Rechenlogik. */

export type LayingDistanceCm = 10 | 15 | 20;

/** Rohrlänge je m² Verlegefläche */
export const PIPE_PER_M2: Record<LayingDistanceCm, number> = { 10: 10, 15: 6.7, 20: 5 };
export const LAYING_DISTANCES: readonly LayingDistanceCm[] = [10, 15, 20];

export interface UfhPipeResult {
  /** Rohr in der Fläche (m) */
  areaPipeM: number;
  /** Summe der Anbindeleitungen aller Kreise (m) */
  totalConnectionM: number;
  totalPipeM: number;
  circuits: number;
  avgCircuitM: number;
  status: 'ok' | 'warn';
}

export function calculateUfhPipeLength(
  areaM2: number,
  distanceCm: LayingDistanceCm,
  connectionM: number,
  maxCircuitM: number
): UfhPipeResult {
  if (!Number.isFinite(areaM2) || areaM2 <= 0) throw new Error('Fläche muss größer als 0 m² sein.');
  if (!(distanceCm in PIPE_PER_M2)) throw new Error('Unbekannter Verlegeabstand.');
  if (!Number.isFinite(connectionM) || connectionM < 0)
    throw new Error('Anbindeleitung darf nicht negativ sein.');
  if (!Number.isFinite(maxCircuitM) || maxCircuitM <= 0)
    throw new Error('Maximale Kreislänge muss größer als 0 m sein.');
  if (connectionM >= maxCircuitM)
    throw new Error('Anbindeleitung je Kreis muss kleiner als die maximale Kreislänge sein.');

  const areaPipeM = Number((areaM2 * PIPE_PER_M2[distanceCm]).toFixed(9));
  const netMaxPerCircuit = maxCircuitM - connectionM;
  const circuits = Math.max(1, Math.ceil(areaPipeM / netMaxPerCircuit - 1e-9));
  const totalConnectionM = Number((circuits * connectionM).toFixed(9));
  const totalPipeM = Number((areaPipeM + totalConnectionM).toFixed(9));
  const avgCircuitM = totalPipeM / circuits;
  return {
    areaPipeM,
    totalConnectionM,
    totalPipeM,
    circuits,
    avgCircuitM,
    status: avgCircuitM > maxCircuitM * 0.9 + 1e-9 ? 'warn' : 'ok',
  };
}
