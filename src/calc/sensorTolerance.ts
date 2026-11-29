/** Toleranzklassen für Pt100/Pt1000 nach IEC 60751. Reine Rechenlogik. */

export type RtdType = 'PT100' | 'PT1000';
export type ToleranceClass = 'AA' | 'A' | 'B';

export const RTD_R0: Record<RtdType, number> = { PT100: 100, PT1000: 1000 };

export const TOLERANCE_CLASSES: Record<ToleranceClass, { a: number; b: number; label: string }> = {
  AA: { a: 0.1, b: 0.0017, label: 'AA' },
  A: { a: 0.15, b: 0.002, label: 'A' },
  B: { a: 0.3, b: 0.005, label: 'B' },
};

/** Gültigkeitsgrenzen nach IEC 60751 (drahtgewickelt) je Toleranzklasse in °C */
export const TOLERANCE_CLASS_LIMITS: Record<ToleranceClass, { minC: number; maxC: number }> = {
  AA: { minC: -50, maxC: 250 },
  A: { minC: -100, maxC: 450 },
  B: { minC: -196, maxC: 600 },
};

const CVD_A = 3.9083e-3;
const CVD_B = -5.775e-7;
const CVD_C = -4.183e-12;

/** Steigung dR/dt der Kennlinie in Ω/K (Callendar-Van-Dusen, IEC 60751). */
export function rtdSlopeOhmPerK(type: RtdType, tempC: number): number {
  const r0 = RTD_R0[type];
  if (tempC >= 0) return r0 * (CVD_A + 2 * CVD_B * tempC);
  return r0 * (CVD_A + 2 * CVD_B * tempC + CVD_C * (4 * tempC ** 3 - 300 * tempC ** 2));
}

export interface SensorToleranceResult {
  /** Zulässige Abweichung ±K */
  toleranceK: number;
  /** Zulässige Abweichung ±Ω */
  toleranceOhm: number;
  /** Steigung in Ω/K an dieser Temperatur */
  slopeOhmPerK: number;
  /** Ob die Temperatur im genormten Gültigkeitsbereich der Klasse liegt */
  inClassRange: boolean;
  /** Norm-Gültigkeitsbereich der gewählten Klasse */
  classRange: { minC: number; maxC: number };
  /** Hinweistext außerhalb des Normbereichs, sonst null */
  rangeWarning: string | null;
}

export function toleranceKelvin(cls: ToleranceClass, tempC: number): number {
  const c = TOLERANCE_CLASSES[cls];
  return c.a + c.b * Math.abs(tempC);
}

export function calculateSensorTolerance(
  type: RtdType,
  cls: ToleranceClass,
  tempC: number
): SensorToleranceResult {
  if (!Number.isFinite(tempC)) throw new Error('Temperatur muss eine Zahl sein.');
  if (tempC < -200 || tempC > 850)
    throw new Error('Temperatur muss zwischen −200 und 850 °C liegen.');
  const toleranceK = toleranceKelvin(cls, tempC);
  const slope = rtdSlopeOhmPerK(type, tempC);
  const classRange = TOLERANCE_CLASS_LIMITS[cls];
  const inClassRange = tempC >= classRange.minC && tempC <= classRange.maxC;
  const rangeWarning = inClassRange
    ? null
    : `Klasse ${cls} ist nach IEC 60751 (drahtgewickelt) nur für ${String(classRange.minC).replace('-', '−')} bis +${classRange.maxC} °C definiert (Wert extrapoliert).`;
  return {
    toleranceK,
    toleranceOhm: toleranceK * slope,
    slopeOhmPerK: slope,
    inClassRange,
    classRange,
    rangeWarning,
  };
}
