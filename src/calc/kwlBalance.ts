/** KWL-Luftmengenbilanz: Zuluft gegen Abluft. Reine Rechenlogik. */

export type BalanceStatus = 'ok' | 'warn' | 'critical';

export interface BalanceResult {
  supplyM3h: number;
  extractM3h: number;
  /** Zuluft − Abluft in m³/h (positiv = Überdruck) */
  differenceM3h: number;
  /** Differenz bezogen auf die größere Summe in % */
  differencePercent: number;
  status: BalanceStatus;
}

function sum(values: readonly number[], label: string): number {
  if (values.some((v) => !Number.isFinite(v) || v < 0))
    throw new Error(`${label}: Luftmengen dürfen nicht negativ sein.`);
  return values.reduce((a, b) => a + b, 0);
}

export function calculateKwlBalance(
  supply: readonly number[],
  extract: readonly number[]
): BalanceResult {
  const supplyM3h = sum(supply, 'Zuluft');
  const extractM3h = sum(extract, 'Abluft');
  const larger = Math.max(supplyM3h, extractM3h);
  if (larger <= 0) throw new Error('Mindestens eine Luftmenge größer als 0 eingeben.');
  const differenceM3h = supplyM3h - extractM3h;
  const differencePercent = (Math.abs(differenceM3h) / larger) * 100;
  const status: BalanceStatus =
    differencePercent <= 5 + 1e-9 ? 'ok' : differencePercent <= 10 + 1e-9 ? 'warn' : 'critical';
  return { supplyM3h, extractM3h, differenceM3h, differencePercent, status };
}
