/** S0-Impulszähler: Leistung aus Impulsen. Reine Rechenlogik. */

export type S0Mode = 'interval' | 'count';

export const METER_CONSTANTS = [100, 800, 1000, 2000] as const;

export interface S0Result {
  powerKw: number;
  powerW: number;
  pulses: number;
  seconds: number;
}

export function calculateS0(
  mode: S0Mode,
  constantImpPerKwh: number,
  seconds: number,
  pulses = 1
): S0Result {
  if (!Number.isFinite(constantImpPerKwh) || constantImpPerKwh <= 0)
    throw new Error('Zählerkonstante muss größer als 0 Imp/kWh sein.');
  if (!Number.isFinite(seconds) || seconds <= 0) throw new Error('Zeit muss größer als 0 s sein.');
  const n = mode === 'interval' ? 1 : pulses;
  if (!Number.isFinite(n) || n <= 0) throw new Error('Impulsanzahl muss größer als 0 sein.');
  const powerKw = (3600 * n) / (constantImpPerKwh * seconds);
  return { powerKw, powerW: powerKw * 1000, pulses: n, seconds };
}
