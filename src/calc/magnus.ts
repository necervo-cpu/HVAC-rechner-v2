/**
 * Zentrale Magnus-Formeln (WMO / Sonntag) für Sättigungsdampfdruck sowie Tau- und Frostpunkt.
 * Über Wasser (≥ 0 °C): a = 17,62; b = 243,12 °C
 * Über Eis    (< 0 °C): a = 22,46; b = 272,62 °C
 */

export const MAGNUS_E0_HPA = 6.112;
export const MAGNUS_WATER = { a: 17.62, b: 243.12 } as const;
export const MAGNUS_ICE = { a: 22.46, b: 272.62 } as const;

/** Sättigungsdampfdruck über flüssigem Wasser in hPa. */
export function saturationPressureWaterHpa(tempC: number): number {
  return MAGNUS_E0_HPA * Math.exp((MAGNUS_WATER.a * tempC) / (MAGNUS_WATER.b + tempC));
}

/** Sättigungsdampfdruck über Eis in hPa (< 0 °C). */
export function saturationPressureIceHpa(tempC: number): number {
  return MAGNUS_E0_HPA * Math.exp((MAGNUS_ICE.a * tempC) / (MAGNUS_ICE.b + tempC));
}

/** Sättigungsdampfdruck in hPa (ab 0 °C über Wasser, unter 0 °C über Eis). */
export function saturationPressureHpa(tempC: number): number {
  return tempC < 0 ? saturationPressureIceHpa(tempC) : saturationPressureWaterHpa(tempC);
}

/** Tau- bzw. Frostpunkt aus Partialdampfdruck in hPa (unter 6,112 hPa über Eis). */
export function dewOrFrostPointFromVaporHpa(vaporHpa: number): {
  tempC: number;
  isFrostPoint: boolean;
} {
  const isFrostPoint = vaporHpa < MAGNUS_E0_HPA;
  const { a, b } = isFrostPoint ? MAGNUS_ICE : MAGNUS_WATER;
  const gamma = Math.log(vaporHpa / MAGNUS_E0_HPA);
  return {
    tempC: (b * gamma) / (a - gamma),
    isFrostPoint,
  };
}

/** Reifpunkt über Eis nach WMO-Definition (rel. Feuchte auf Wasser bezogen). */
export function frostPointFromWmoRhC(tempC: number, relHumidity: number): number {
  const pv = (relHumidity / 100) * saturationPressureWaterHpa(tempC);
  const gammaIce = Math.log(pv / MAGNUS_E0_HPA);
  return (MAGNUS_ICE.b * gammaIce) / (MAGNUS_ICE.a - gammaIce);
}
