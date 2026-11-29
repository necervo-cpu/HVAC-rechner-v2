/** Spezifische Ventilator-Leistung (SFP) und Klasse nach DIN EN 16798. Reine Rechenlogik. */

export type SfpStatus = 'ok' | 'warn' | 'critical';

export const SFP_LIMITS = [500, 750, 1250, 2000, 3000, 4500] as const;

export interface SfpResult {
  /** in W/(m³/s) */
  sfp: number;
  whPerM3: number;
  /** 1 bis 7 */
  sfpClass: number;
  status: SfpStatus;
}

export function calculateSfp(powerW: number, flowM3h: number): SfpResult {
  if (!Number.isFinite(powerW) || powerW <= 0)
    throw new Error('Leistungsaufnahme muss größer als 0 W sein.');
  if (!Number.isFinite(flowM3h) || flowM3h <= 0)
    throw new Error('Volumenstrom muss größer als 0 m³/h sein.');
  const sfp = powerW / (flowM3h / 3600);
  const idx = SFP_LIMITS.findIndex((limit) => sfp <= limit + 1e-9);
  const sfpClass = idx === -1 ? 7 : idx + 1;
  return {
    sfp,
    whPerM3: powerW / flowM3h,
    sfpClass,
    status: sfpClass <= 3 ? 'ok' : sfpClass <= 5 ? 'warn' : 'critical',
  };
}
