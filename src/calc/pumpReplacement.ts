/** Pumpenaustausch: Stromersparnis, CO₂ und Amortisation. Reine Rechenlogik. */

export type NewPumpMode = 'average' | 'profile';

/** EU-Lastprofil: Zeitanteil bei 100/75/50/25 % Förderstrom. */
export const LOAD_PROFILE = [
  { share: 0.06, powerShare: 1.0 },
  { share: 0.15, powerShare: 0.6 },
  { share: 0.35, powerShare: 0.32 },
  { share: 0.44, powerShare: 0.15 },
] as const;

/** CO₂-Faktor Strommix in kg/kWh */
export const CO2_KG_PER_KWH = 0.38;

/**
 * Mittlere Leistungsaufnahme einer geregelten Pumpe aus P max. Näherung:
 * Leistungsanteile 100/60/32/15 % bei 100/75/50/25 % Förderstrom (inkl. Elektronikverluste).
 */
export function profileAverageW(pMaxW: number): number {
  return LOAD_PROFILE.reduce((sum, p) => sum + p.share * p.powerShare * pMaxW, 0);
}

export interface PumpReplacementInput {
  oldW: number;
  newW: number;
  /** `average`: newW ist die mittlere Leistung; `profile`: newW ist P max (Lastprofil) */
  mode: NewPumpMode;
  hoursPerYear: number;
  priceCtPerKwh: number;
  investEur: number;
}

export interface PumpReplacementResult {
  newAverageW: number;
  oldKwh: number;
  newKwh: number;
  savingKwh: number;
  oldCostEur: number;
  newCostEur: number;
  savingEur: number;
  co2KgPerYear: number;
  /** null, wenn keine Ersparnis */
  paybackYears: number | null;
}

export function calculatePumpReplacement(i: PumpReplacementInput): PumpReplacementResult {
  if (!Number.isFinite(i.oldW) || i.oldW <= 0)
    throw new Error('Leistung der alten Pumpe muss größer als 0 W sein.');
  if (!Number.isFinite(i.newW) || i.newW <= 0)
    throw new Error('Leistung der neuen Pumpe muss größer als 0 W sein.');
  if (!Number.isFinite(i.hoursPerYear) || i.hoursPerYear <= 0 || i.hoursPerYear > 8784)
    throw new Error('Betriebsstunden zwischen 1 und 8784 h pro Jahr eingeben.');
  if (!Number.isFinite(i.priceCtPerKwh) || i.priceCtPerKwh < 0)
    throw new Error('Strompreis darf nicht negativ sein.');
  if (!Number.isFinite(i.investEur) || i.investEur < 0)
    throw new Error('Anschaffungskosten dürfen nicht negativ sein.');

  const newAverageW = i.mode === 'profile' ? profileAverageW(i.newW) : i.newW;
  const oldKwh = (i.oldW * i.hoursPerYear) / 1000;
  const newKwh = (newAverageW * i.hoursPerYear) / 1000;
  const savingKwh = oldKwh - newKwh;
  const oldCostEur = (oldKwh * i.priceCtPerKwh) / 100;
  const newCostEur = (newKwh * i.priceCtPerKwh) / 100;
  const savingEur = oldCostEur - newCostEur;
  return {
    newAverageW,
    oldKwh,
    newKwh,
    savingKwh,
    oldCostEur,
    newCostEur,
    savingEur,
    co2KgPerYear: savingKwh * CO2_KG_PER_KWH,
    paybackYears: savingEur > 0 ? i.investEur / savingEur : null,
  };
}
