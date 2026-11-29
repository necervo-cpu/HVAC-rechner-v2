/** Stromkosten und Laufzeit. Reine Rechenlogik. */

export type PowerUnit = 'W' | 'kW';

export interface EnergyCostInput {
  power: number;
  powerUnit: PowerUnit;
  hoursPerDay: number;
  daysPerYear: number;
  priceCtPerKwh: number;
}

export interface EnergyPeriod {
  kwh: number;
  cost: number;
}

export interface EnergyCostResult {
  powerKw: number;
  day: EnergyPeriod;
  /** 30 Tage */
  month: EnergyPeriod;
  year: EnergyPeriod;
}

export const DAYS_PER_MONTH = 30;

export function calculateEnergyCost(input: EnergyCostInput): EnergyCostResult {
  const { power, powerUnit, hoursPerDay, daysPerYear, priceCtPerKwh } = input;
  if (!Number.isFinite(power) || power <= 0) throw new Error('Leistung muss größer als 0 sein.');
  if (!Number.isFinite(hoursPerDay) || hoursPerDay <= 0 || hoursPerDay > 24) {
    throw new Error('Laufzeit muss zwischen 0 und 24 h pro Tag liegen.');
  }
  if (!Number.isFinite(daysPerYear) || daysPerYear <= 0 || daysPerYear > 366) {
    throw new Error('Tage pro Jahr müssen zwischen 1 und 366 liegen.');
  }
  if (!Number.isFinite(priceCtPerKwh) || priceCtPerKwh < 0)
    throw new Error('Strompreis darf nicht negativ sein.');

  const powerKw = powerUnit === 'W' ? power / 1000 : power;
  const dayKwh = powerKw * hoursPerDay;
  const period = (days: number): EnergyPeriod => ({
    kwh: dayKwh * days,
    cost: (dayKwh * days * priceCtPerKwh) / 100,
  });
  return { powerKw, day: period(1), month: period(DAYS_PER_MONTH), year: period(daysPerYear) };
}
