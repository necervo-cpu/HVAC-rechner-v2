/** Austrittsgeschwindigkeit am Luftauslass. Reine Rechenlogik. */

export type DiffuserStatus = 'ok' | 'warn' | 'critical';

export interface AirDiffuserResult {
  velocityMs: number;
  status: DiffuserStatus;
}

export function diffuserStatus(v: number, okMax = 2.5, warnMax = 4): DiffuserStatus {
  return v <= okMax + 1e-9 ? 'ok' : v <= warnMax + 1e-9 ? 'warn' : 'critical';
}

export function calculateAirDiffuser(flowM3h: number, freeAreaCm2: number): AirDiffuserResult {
  if (!Number.isFinite(flowM3h) || flowM3h <= 0)
    throw new Error('Volumenstrom muss größer als 0 m³/h sein.');
  if (!Number.isFinite(freeAreaCm2) || freeAreaCm2 <= 0)
    throw new Error('Freier Querschnitt muss größer als 0 cm² sein.');
  const velocityMs = flowM3h / (3600 * (freeAreaCm2 / 10000));
  return { velocityMs, status: diffuserStatus(velocityMs) };
}
