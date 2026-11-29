/** TA-Lärm-Check für Außengeräte am Nachbarfenster. Reine Rechenlogik. */

export type InstallationId = 'free' | 'wall' | 'corner';
export type NoiseAreaId = 'wr' | 'wa' | 'mi';
export type NoiseStatus = 'ok' | 'warn' | 'critical';

/** Richtwirkungsmaß D_I in dB (Q = 2 / 4 / 8) */
export const INSTALLATIONS: Record<InstallationId, { label: string; q: number; di: number }> = {
  free: { label: 'Freifeld', q: 2, di: 3 },
  wall: { label: 'Wand', q: 4, di: 6 },
  corner: { label: 'Ecke', q: 8, di: 9 },
};

/** Immissionsrichtwerte nachts in dB(A) */
export const NOISE_AREAS: Record<NoiseAreaId, { label: string; limitDb: number }> = {
  wr: { label: 'Reines Wohngebiet', limitDb: 35 },
  wa: { label: 'Allgemeines Wohngebiet', limitDb: 40 },
  mi: { label: 'Mischgebiet', limitDb: 45 },
};

export const INSTALLATION_IDS = Object.keys(INSTALLATIONS) as InstallationId[];
export const NOISE_AREA_IDS = Object.keys(NOISE_AREAS) as NoiseAreaId[];

export interface AcNoiseResult {
  /** Beurteilungspegel am Immissionsort in dB(A) */
  levelDb: number;
  limitDb: number;
  /** Grenzwert − Pegel (positiv = Reserve) */
  marginDb: number;
  status: NoiseStatus;
  /** Höchstzulässiger Schallleistungspegel bei diesem Abstand */
  maxLwaDb: number;
  /** Mindestabstand für den Grenzwert in m */
  minDistanceM: number;
  /** true, wenn r < 1 m (Fernfeldformel im Nahfeld ungenau) */
  nearField: boolean;
}

export function calculateAcNoise(
  lwaDb: number,
  distanceM: number,
  installation: InstallationId,
  area: NoiseAreaId
): AcNoiseResult {
  const inst = INSTALLATIONS[installation];
  const zone = NOISE_AREAS[area];
  if (!inst) throw new Error('Unbekannte Aufstellung.');
  if (!zone) throw new Error('Unbekanntes Gebiet.');
  if (!Number.isFinite(lwaDb) || lwaDb <= 0 || lwaDb > 250)
    throw new Error('Schallleistungspegel muss zwischen 0 und 250 dB(A) liegen.');
  if (!Number.isFinite(distanceM) || distanceM <= 0)
    throw new Error('Abstand muss größer als 0 m sein.');
  const levelDb = lwaDb + inst.di - 20 * Math.log10(distanceM) - 11;
  const marginDb = zone.limitDb - levelDb;
  const status: NoiseStatus = marginDb < -1e-9 ? 'critical' : marginDb < 3 - 1e-9 ? 'warn' : 'ok';
  const minDistanceRaw = 10 ** ((lwaDb + inst.di - 11 - zone.limitDb) / 20);
  const minDistanceM = Number.isFinite(minDistanceRaw) ? minDistanceRaw : 999999;
  return {
    levelDb,
    limitDb: zone.limitDb,
    marginDb,
    status,
    maxLwaDb: zone.limitDb - inst.di + 20 * Math.log10(distanceM) + 11,
    minDistanceM,
    nearField: distanceM < 1,
  };
}
