/** Wärmeverlust der Zirkulationsleitung. Reine Rechenlogik. */

export type CirculationStandardId = 'good' | 'medium' | 'bad';

/** Spezifischer Verlust je Meter Zirkulationsleitung in W/m */
export const CIRCULATION_STANDARDS: Record<
  CirculationStandardId,
  { label: string; wattPerM: number }
> = {
  good: { label: 'Gut / GEG', wattPerM: 7 },
  medium: { label: 'Mittel', wattPerM: 12 },
  bad: { label: 'Schlecht', wattPerM: 22 },
};

export const CIRCULATION_STANDARD_IDS = Object.keys(
  CIRCULATION_STANDARDS
) as CirculationStandardId[];
export const DAYS_PER_YEAR = 365;

export interface CirculationLossResult {
  watt: number;
  kwhPerYear: number;
  euroPerYear: number;
  /** Jahresverlust bei 24 h Dauerbetrieb */
  continuousKwhPerYear: number;
  continuousEuroPerYear: number;
}

export function calculateCirculationLoss(
  lengthM: number,
  wattPerM: number,
  hoursPerDay: number,
  priceCtPerKwh: number
): CirculationLossResult {
  if (!Number.isFinite(lengthM) || lengthM <= 0)
    throw new Error('Leitungslänge muss größer als 0 m sein.');
  if (!Number.isFinite(wattPerM) || wattPerM <= 0)
    throw new Error('Spezifischer Verlust muss größer als 0 W/m sein.');
  if (!Number.isFinite(hoursPerDay) || hoursPerDay <= 0 || hoursPerDay > 24)
    throw new Error('Laufzeit muss zwischen 0 und 24 h pro Tag liegen.');
  if (!Number.isFinite(priceCtPerKwh) || priceCtPerKwh <= 0)
    throw new Error('Energiepreis muss größer als 0 ct/kWh sein.');
  const watt = lengthM * wattPerM;
  const kwhPerYear = (watt * hoursPerDay * DAYS_PER_YEAR) / 1000;
  const continuousKwhPerYear = (watt * 24 * DAYS_PER_YEAR) / 1000;
  return {
    watt,
    kwhPerYear,
    euroPerYear: (kwhPerYear * priceCtPerKwh) / 100,
    continuousKwhPerYear,
    continuousEuroPerYear: (continuousKwhPerYear * priceCtPerKwh) / 100,
  };
}
