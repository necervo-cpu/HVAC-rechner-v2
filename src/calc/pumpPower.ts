/** Pumpenleistung und Stromkosten. Reine Rechenlogik. */

export type HeadUnit = 'm' | 'mbar';

/** 1 m Förderhöhe (Wasser) ≈ 98,07 mbar */
export const MBAR_PER_METER = 98.0665;

export interface PumpPowerResult {
  headM: number;
  hydraulicW: number;
  electricW: number;
  annualKwh: number;
  annualCost: number;
}

export function calculatePumpPower(
  flowM3h: number,
  head: number,
  headUnit: HeadUnit,
  efficiencyPercent: number,
  hoursPerYear: number,
  priceCtPerKwh: number
): PumpPowerResult {
  if (!Number.isFinite(flowM3h) || flowM3h <= 0)
    throw new Error('Förderstrom muss größer als 0 m³/h sein.');
  if (!Number.isFinite(head) || head <= 0) throw new Error('Förderhöhe muss größer als 0 sein.');
  if (headUnit !== 'm' && headUnit !== 'mbar')
    throw new Error('Unbekannte Einheit der Förderhöhe.');
  if (!Number.isFinite(efficiencyPercent) || efficiencyPercent <= 0 || efficiencyPercent > 100) {
    throw new Error('Wirkungsgrad muss zwischen 0 (exklusive) und 100 % liegen.');
  }
  if (!Number.isFinite(hoursPerYear) || hoursPerYear <= 0 || hoursPerYear > 8784)
    throw new Error('Laufzeit zwischen 1 und 8784 h pro Jahr eingeben.');
  if (!Number.isFinite(priceCtPerKwh) || priceCtPerKwh < 0)
    throw new Error('Strompreis darf nicht negativ sein.');

  const headM = headUnit === 'm' ? head : head / MBAR_PER_METER;
  const hydraulicW = (flowM3h * headM * 9.81) / 3.6;
  const electricW = hydraulicW / (efficiencyPercent / 100);
  const annualKwh = (electricW / 1000) * hoursPerYear;
  return { headM, hydraulicW, electricW, annualKwh, annualCost: (annualKwh * priceCtPerKwh) / 100 };
}
