/** Heizlast-Überschlag über spezifische Heizlast je m². Reine Rechenlogik. */

export type BuildingStandard = 'old' | 'oldPartial' | 'standard' | 'new' | 'kfw';

export const BUILDING_STANDARDS: Record<
  BuildingStandard,
  { label: string; short: string; wPerM2: number }
> = {
  old: { label: 'Altbau unsaniert', short: 'Altbau', wPerM2: 120 },
  oldPartial: { label: 'Altbau teilsaniert', short: 'Teilsaniert', wPerM2: 85 },
  standard: { label: 'Standard 1995–2010', short: '1995–2010', wPerM2: 60 },
  new: { label: 'Neubau / EnEV', short: 'Neubau', wPerM2: 45 },
  kfw: { label: 'KfW 40/55', short: 'KfW 40/55', wPerM2: 30 },
};

export const HOT_WATER_KW_PER_PERSON = 0.25;
/** Übliche Wärmepumpen-Leistungsklassen in kW */
export const HEAT_PUMP_CLASSES_KW = [4, 6, 8, 10, 12, 14, 16, 20, 25, 30] as const;

export interface HeatingLoadResult {
  baseKw: number;
  hotWaterKw: number;
  totalKw: number;
  /** Kleinste Klasse ≥ Heizlast, `null` über 30 kW */
  recommendedKw: number | null;
}

export function calculateHeatingLoad(
  areaM2: number,
  standard: BuildingStandard,
  persons: number,
  includeHotWater: boolean
): HeatingLoadResult {
  if (!Number.isFinite(areaM2) || areaM2 <= 0) throw new Error('Fläche muss größer als 0 m² sein.');
  if (!(standard in BUILDING_STANDARDS)) throw new Error('Unbekannter Gebäudestandard.');
  if (!Number.isFinite(persons) || persons < 0)
    throw new Error('Personenzahl darf nicht negativ sein.');

  const baseKw = (areaM2 * BUILDING_STANDARDS[standard].wPerM2) / 1000;
  const hotWaterKw = includeHotWater ? persons * HOT_WATER_KW_PER_PERSON : 0;
  const totalKw = baseKw + hotWaterKw;
  return {
    baseKw,
    hotWaterKw,
    totalKw,
    recommendedKw: HEAT_PUMP_CLASSES_KW.find((c) => c >= totalKw - 1e-9) ?? null,
  };
}
