/** Luftdichte aus Temperatur und Höhe. Reine Rechenlogik. */

export const R_AIR = 287.05;
export const NORM_DENSITY = 1.2;

/** Norm-Luftdruck auf Meereshöhe `heightM` in Pa (ISA). */
export function pressureAtAltitudePa(heightM: number): number {
  return 101325 * (1 - (0.0065 * heightM) / 288.15) ** 5.255;
}

export function airDensityKgM3(tempC: number, heightM: number): number {
  return pressureAtAltitudePa(heightM) / (R_AIR * (tempC + 273.15));
}

export interface AirDensityResult {
  pressurePa: number;
  densityKgM3: number;
  /** ρ / 1,20 kg/m³: Faktor, mit dem Normluft-Volumenströme bzw. -Leistungen umzurechnen sind */
  factorVsNorm: number;
}

export function calculateAirDensity(tempC: number, heightM: number): AirDensityResult {
  if (!Number.isFinite(tempC) || tempC <= -100 || tempC > 200)
    throw new Error('Temperatur muss zwischen −100 und 200 °C liegen.');
  if (!Number.isFinite(heightM) || heightM < 0 || heightM > 5000)
    throw new Error('Höhe muss zwischen 0 und 5000 m liegen.');
  const pressurePa = pressureAtAltitudePa(heightM);
  const densityKgM3 = airDensityKgM3(tempC, heightM);
  return { pressurePa, densityKgM3, factorVsNorm: densityKgM3 / NORM_DENSITY };
}
