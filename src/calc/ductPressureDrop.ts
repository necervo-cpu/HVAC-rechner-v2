/** Kanal-Druckverlust-Überschlag (Luft 1,2 kg/m³, λ ≈ 0,022). Reine Rechenlogik. */

export const AIR_DENSITY = 1.2;
export const LAMBDA = 0.022;
export const ZETA_BEND_90 = 0.35;

export interface DuctPressureInput {
  velocityMs: number;
  lengthM: number;
  diameterMm: number;
  bends90: number;
  /** Summe der ζ-Werte sonstiger Formstücke */
  otherZeta?: number;
}

export interface DuctPressureResult {
  dynamicPa: number;
  frictionPa: number;
  fittingsPa: number;
  totalPa: number;
}

export function calculateDuctPressureDrop(input: DuctPressureInput): DuctPressureResult {
  const { velocityMs, lengthM, diameterMm, bends90 } = input;
  const otherZeta = input.otherZeta ?? 0;
  if (!Number.isFinite(velocityMs) || velocityMs <= 0)
    throw new Error('Luftgeschwindigkeit muss größer als 0 m/s sein.');
  if (!Number.isFinite(lengthM) || lengthM <= 0)
    throw new Error('Kanallänge muss größer als 0 m sein.');
  if (!Number.isFinite(diameterMm) || diameterMm <= 0)
    throw new Error('Durchmesser muss größer als 0 mm sein.');
  if (!Number.isInteger(bends90) || bends90 < 0)
    throw new Error('Anzahl der Bögen muss eine ganze Zahl ≥ 0 sein.');
  if (!Number.isFinite(otherZeta) || otherZeta < 0)
    throw new Error('Summe ζ darf nicht negativ sein.');

  const dynamicPa = (AIR_DENSITY / 2) * velocityMs * velocityMs;
  const frictionPa = LAMBDA * (lengthM / (diameterMm / 1000)) * dynamicPa;
  const fittingsPa = (bends90 * ZETA_BEND_90 + otherZeta) * dynamicPa;
  return { dynamicPa, frictionPa, fittingsPa, totalPa: frictionPa + fittingsPa };
}
