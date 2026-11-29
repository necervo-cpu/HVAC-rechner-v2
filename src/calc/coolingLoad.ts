/** Kühllast-Überschlag über spezifische Wärmelast je m³. Reine Rechenlogik. */

export type LoadLevel = 'low' | 'medium' | 'high';

export const LOAD_LEVELS: Record<LoadLevel, { wPerM3: number; label: string }> = {
  low: { wPerM3: 30, label: 'Niedrig' },
  medium: { wPerM3: 40, label: 'Standard' },
  high: { wPerM3: 55, label: 'Hoch' },
};

export const WATTS_PER_PERSON = 100;
export const BTU_PER_KW = 3412.14;
/** Übliche Split-Geräteklassen in kW */
export const SPLIT_CLASSES_KW = [2.0, 2.5, 3.5, 5.0, 7.1, 10.0] as const;

export interface CoolingLoadInput {
  areaM2: number;
  heightM: number;
  level: LoadLevel;
  persons: number;
  equipmentW: number;
}

export interface CoolingLoadResult {
  volumeM3: number;
  roomLoadW: number;
  personsW: number;
  equipmentW: number;
  totalKw: number;
  btuPerHour: number;
  /** Kleinste Geräteklasse ≥ Last, `null` über 10 kW */
  recommendedKw: number | null;
}

export function calculateCoolingLoad(input: CoolingLoadInput): CoolingLoadResult {
  const { areaM2, heightM, level, persons, equipmentW } = input;
  if (!Number.isFinite(areaM2) || areaM2 <= 0)
    throw new Error('Raumfläche muss größer als 0 m² sein.');
  if (!Number.isFinite(heightM) || heightM <= 0)
    throw new Error('Raumhöhe muss größer als 0 m sein.');
  if (!(level in LOAD_LEVELS)) throw new Error('Unbekannte Laststufe.');
  if (!Number.isFinite(persons) || persons < 0)
    throw new Error('Personenzahl darf nicht negativ sein.');
  if (!Number.isFinite(equipmentW) || equipmentW < 0)
    throw new Error('Gerätelast darf nicht negativ sein.');

  const volumeM3 = areaM2 * heightM;
  const roomLoadW = volumeM3 * LOAD_LEVELS[level].wPerM3;
  const personsW = persons * WATTS_PER_PERSON;
  const totalW = roomLoadW + personsW + equipmentW;
  const totalKw = totalW / 1000;
  return {
    volumeM3,
    roomLoadW,
    personsW,
    equipmentW,
    totalKw,
    btuPerHour: totalKw * BTU_PER_KW,
    recommendedKw: SPLIT_CLASSES_KW.find((c) => c >= totalKw - 1e-9) ?? null,
  };
}
