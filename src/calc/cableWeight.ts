/** Kabelgewicht und Kupferanteil (Praxis-Richtwerte). Reine Rechenlogik. */

export type CableTypeId =
  | 'nym3x1_5'
  | 'nym5x1_5'
  | 'nym5x2_5'
  | 'nym5x6'
  | 'nym5x10'
  | 'nyy5x16'
  | 'ysly5x075'
  | 'nym7x1_5';

export interface CableType {
  label: string;
  /** Gesamtgewicht in kg/km */
  weightKgPerKm: number;
  /** Kupferzahl in kg/km */
  copperKgPerKm: number;
}

export const CABLE_TYPES: Record<CableTypeId, CableType> = {
  nym3x1_5: { label: 'NYM-J 3×1,5', weightKgPerKm: 120, copperKgPerKm: 43 },
  nym5x1_5: { label: 'NYM-J 5×1,5', weightKgPerKm: 175, copperKgPerKm: 72 },
  nym5x2_5: { label: 'NYM-J 5×2,5', weightKgPerKm: 250, copperKgPerKm: 120 },
  nym5x6: { label: 'NYM-J 5×6', weightKgPerKm: 530, copperKgPerKm: 288 },
  nym5x10: { label: 'NYM-J 5×10', weightKgPerKm: 840, copperKgPerKm: 480 },
  nyy5x16: { label: 'NYY-J 5×16', weightKgPerKm: 1260, copperKgPerKm: 768 },
  ysly5x075: { label: 'YSLY-JB 5×0,75', weightKgPerKm: 95, copperKgPerKm: 36 },
  nym7x1_5: { label: 'NYM-J 7×1,5', weightKgPerKm: 235, copperKgPerKm: 100 },
};

export const CABLE_TYPE_IDS = Object.keys(CABLE_TYPES) as CableTypeId[];

export interface CableWeightResult {
  totalKg: number;
  copperKg: number;
  /** Kupferanteil am Gesamtgewicht in % */
  copperSharePercent: number;
}

export function calculateCableWeight(type: CableTypeId, lengthM: number): CableWeightResult {
  const t = CABLE_TYPES[type];
  if (!t) throw new Error('Unbekannter Kabeltyp.');
  if (!Number.isFinite(lengthM) || lengthM <= 0) throw new Error('Länge muss größer als 0 m sein.');
  const totalKg = (t.weightKgPerKm * lengthM) / 1000;
  const copperKg = (t.copperKgPerKm * lengthM) / 1000;
  return { totalKg, copperKg, copperSharePercent: (copperKg / totalKg) * 100 };
}
