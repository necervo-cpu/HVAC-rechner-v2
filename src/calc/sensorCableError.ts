/** Messfehler durch Leitungswiderstand bei 2-Leiter-Fühlern. Reine Rechenlogik. */

export type SensorKind = 'PT100' | 'PT1000' | 'Ni1000' | 'LG_Ni1000';
export type CableErrorStatus = 'ok' | 'warn' | 'critical';

/** Mittlere Steigung (0–100 °C) in Ω/K */
export const SENSOR_SLOPES: Record<SensorKind, number> = {
  PT100: 0.385,
  PT1000: 3.85,
  Ni1000: 6.18,
  LG_Ni1000: 5.0,
};

export const SENSOR_KIND_LABELS: Record<SensorKind, string> = {
  PT100: 'Pt100',
  PT1000: 'Pt1000',
  Ni1000: 'Ni1000 DIN (TK 6180)',
  LG_Ni1000: 'LG-Ni1000 (TK 5000)',
};

export const COPPER_KAPPA = 56;

export interface CableErrorResult {
  loopResistanceOhm: number;
  errorK: number;
  status: CableErrorStatus;
}

export function calculateSensorCableError(
  lengthM: number,
  crossSectionMm2: number,
  sensor: SensorKind
): CableErrorResult {
  if (!Number.isFinite(lengthM) || lengthM <= 0)
    throw new Error('Kabellänge muss größer als 0 m sein.');
  if (!Number.isFinite(crossSectionMm2) || crossSectionMm2 <= 0)
    throw new Error('Aderquerschnitt muss größer als 0 mm² sein.');
  if (!(sensor in SENSOR_SLOPES)) throw new Error('Unbekannter Fühlertyp.');

  const loopResistanceOhm = (2 * lengthM) / (COPPER_KAPPA * crossSectionMm2);
  const errorK = loopResistanceOhm / SENSOR_SLOPES[sensor];
  const status: CableErrorStatus = errorK < 0.3 ? 'ok' : errorK <= 1.0 ? 'warn' : 'critical';
  return { loopResistanceOhm, errorK, status };
}
