/** Barometrische Höhenformel (ISA) und Siedepunkt von Wasser. Reine Rechenlogik. */

export const SEA_LEVEL_HPA = 1013.25;

/** Norm-Luftdruck in hPa auf Meereshöhe `heightM`. */
export function pressureAtAltitudeHpa(heightM: number): number {
  return SEA_LEVEL_HPA * (1 - (0.0065 * heightM) / 288.15) ** 5.255;
}

/** Siedetemperatur von Wasser in °C bei Druck `pressureHpa` (Antoine-Gleichung, gültig 1–100 °C). */
export function boilingPointWaterC(pressureHpa: number): number {
  if (!Number.isFinite(pressureHpa) || pressureHpa <= 0)
    throw new Error('Druck muss größer als 0 hPa sein.');
  const mmHg = pressureHpa * 0.750062;
  return 1730.63 / (8.07131 - Math.log10(mmHg)) - 233.426;
}

export interface BarometricAltitudeResult {
  pressureHpa: number;
  pressureBar: number;
  boilingPointC: number;
  /** Anteil vom Meeresspiegeldruck in % */
  percentOfSeaLevel: number;
}

export function calculateBarometricAltitude(heightM: number): BarometricAltitudeResult {
  if (!Number.isFinite(heightM) || heightM < 0 || heightM > 3000)
    throw new Error('Höhe muss zwischen 0 und 3000 m liegen.');
  const pressureHpa = pressureAtAltitudeHpa(heightM);
  return {
    pressureHpa,
    pressureBar: pressureHpa / 1000,
    boilingPointC: boilingPointWaterC(pressureHpa),
    percentOfSeaLevel: (pressureHpa / SEA_LEVEL_HPA) * 100,
  };
}
