/** Energiekosten des Filter-Druckverlusts. Reine Rechenlogik. */

export interface FilterEnergyResult {
  kwhPerYear: number;
  euroPerYear: number;
  /** Elektrische Leistungsaufnahme für den Druckverlust in W */
  powerW: number;
}

export function filterEnergyKwh(
  flowM3h: number,
  dpPa: number,
  hours: number,
  efficiencyPercent: number
): number {
  return (flowM3h * dpPa * hours) / (3600 * 1000 * (efficiencyPercent / 100));
}

export function calculateFilterEnergy(
  flowM3h: number,
  dpPa: number,
  hoursPerYear: number,
  efficiencyPercent: number,
  priceCtPerKwh: number
): FilterEnergyResult {
  if (!Number.isFinite(flowM3h) || flowM3h <= 0)
    throw new Error('Volumenstrom muss größer als 0 m³/h sein.');
  if (!Number.isFinite(dpPa) || dpPa <= 0)
    throw new Error('Druckverlust muss größer als 0 Pa sein.');
  if (!Number.isFinite(hoursPerYear) || hoursPerYear <= 0 || hoursPerYear > 8760)
    throw new Error('Betriebsstunden müssen zwischen 0 und 8760 h liegen.');
  if (!Number.isFinite(efficiencyPercent) || efficiencyPercent <= 0 || efficiencyPercent > 100)
    throw new Error('Wirkungsgrad muss zwischen 0 und 100 % liegen.');
  if (!Number.isFinite(priceCtPerKwh) || priceCtPerKwh <= 0)
    throw new Error('Strompreis muss größer als 0 ct/kWh sein.');
  const kwhPerYear = filterEnergyKwh(flowM3h, dpPa, hoursPerYear, efficiencyPercent);
  return {
    kwhPerYear,
    euroPerYear: (kwhPerYear * priceCtPerKwh) / 100,
    powerW: ((flowM3h / 3600) * dpPa) / (efficiencyPercent / 100),
  };
}

/** Sauberer Filter gegen Filter mit zusätzlichem Druckverlust (z. B. +100 Pa verschmutzt). */
export function calculateFilterEnergyWithExtra(
  flowM3h: number,
  dpPa: number,
  extraDpPa: number,
  hoursPerYear: number,
  efficiencyPercent: number,
  priceCtPerKwh: number
): {
  clean: FilterEnergyResult;
  dirty: FilterEnergyResult;
  extraEuroPerYear: number;
  extraKwhPerYear: number;
} {
  if (!Number.isFinite(extraDpPa) || extraDpPa <= 0)
    throw new Error('Zusätzlicher Druckverlust muss größer als 0 Pa sein.');
  const clean = calculateFilterEnergy(
    flowM3h,
    dpPa,
    hoursPerYear,
    efficiencyPercent,
    priceCtPerKwh
  );
  const dirty = calculateFilterEnergy(
    flowM3h,
    dpPa + extraDpPa,
    hoursPerYear,
    efficiencyPercent,
    priceCtPerKwh
  );
  return {
    clean,
    dirty,
    extraEuroPerYear: dirty.euroPerYear - clean.euroPerYear,
    extraKwhPerYear: dirty.kwhPerYear - clean.kwhPerYear,
  };
}
