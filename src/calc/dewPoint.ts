/** Taupunkt / Frostpunkt nach Magnus (ab 0 °C über Wasser, unter 0 °C über Eis). */
import { dewOrFrostPointFromVaporHpa, saturationPressureHpa } from './magnus';

export type DewPointStatus = 'ok' | 'warn' | 'critical';

export interface DewPointInput {
  tempC: number;
  relHumidity: number;
  surfaceTempC?: number;
  safetyMarginK?: number;
}

export interface DewPointResult {
  dewPointC: number;
  /** True, wenn Tau-/Frostpunkt unter 0 °C liegt (Reifbildung über Eis) */
  isFrostPoint: boolean;
  /** Absolute Feuchte in g/m³ */
  absHumidityGm3: number;
  /** Nur mit Oberflächentemperatur */
  status: DewPointStatus | null;
  /** Abstand Oberfläche − Taupunkt in K */
  marginK: number | null;
}

export function calculateDewPoint(input: DewPointInput): DewPointResult {
  const { tempC, relHumidity, surfaceTempC } = input;
  const safety = input.safetyMarginK ?? 2;
  if (!Number.isFinite(tempC) || tempC < -45 || tempC > 60)
    throw new Error('Lufttemperatur zwischen −45 und 60 °C eingeben.');
  if (!Number.isFinite(relHumidity) || relHumidity <= 0 || relHumidity > 100) {
    throw new Error('Relative Feuchte muss zwischen 0 (exklusive) und 100 % liegen.');
  }
  if (surfaceTempC !== undefined && !Number.isFinite(surfaceTempC))
    throw new Error('Oberflächentemperatur ungültig.');
  if (!Number.isFinite(safety) || safety < 0) throw new Error('Sicherheitsabstand ungültig.');

  const vaporHpa = (relHumidity / 100) * saturationPressureHpa(tempC);
  const { tempC: dewPointC, isFrostPoint } = dewOrFrostPointFromVaporHpa(vaporHpa);
  const absHumidityGm3 = (216.7 * vaporHpa) / (273.15 + tempC);

  let status: DewPointStatus | null = null;
  let marginK: number | null = null;
  if (surfaceTempC !== undefined) {
    marginK = surfaceTempC - dewPointC;
    if (marginK <= 0) status = 'critical';
    else if (marginK <= safety) status = 'warn';
    else status = 'ok';
  }
  return { dewPointC, isFrostPoint, absHumidityGm3, status, marginK };
}
