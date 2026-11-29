/** WRG-Temperaturänderungsgrad (Zuluftseite). Reine Rechenlogik. */

export type HeatRecoveryStatus = 'ok' | 'warn' | 'critical';

export const MIN_TEMP_DIFF_K = 2;

export interface HeatRecoveryInput {
  outdoorC: number;
  supplyC: number;
  extractC: number;
  minOk?: number;
  minWarn?: number;
}

export interface HeatRecoveryResult {
  efficiencyPercent: number;
  status: HeatRecoveryStatus;
  /** Hinweis bei unplausiblem Wert */
  note: string | null;
}

export function calculateHeatRecovery(input: HeatRecoveryInput): HeatRecoveryResult {
  const { outdoorC, supplyC, extractC } = input;
  const minOk = input.minOk ?? 75;
  const minWarn = Math.min(input.minWarn ?? 60, minOk);
  if (![outdoorC, supplyC, extractC].every(Number.isFinite))
    throw new Error('Temperaturen ungültig.');
  if (Math.abs(extractC - outdoorC) < MIN_TEMP_DIFF_K) {
    throw new Error('Temperaturdifferenz Abluft − Außenluft zu klein (mindestens 2 K nötig).');
  }

  const efficiencyPercent = ((supplyC - outdoorC) / (extractC - outdoorC)) * 100;
  let note: string | null = null;
  let status: HeatRecoveryStatus;
  if (efficiencyPercent < 0 || efficiencyPercent > 100) {
    status = 'warn';
    note = 'Unplausibel: Zuluft liegt außerhalb von Außenluft und Abluft. Messwerte prüfen.';
  } else if (efficiencyPercent >= minOk - 1e-9) {
    status = 'ok';
  } else if (efficiencyPercent >= minWarn - 1e-9) {
    status = 'warn';
  } else {
    status = 'critical';
    note = 'Niedrig: Bypass, Filter und Wärmetauscher prüfen.';
  }
  return { efficiencyPercent, status, note };
}
