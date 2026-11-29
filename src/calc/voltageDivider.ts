/** Spannungsteiler. Reine Rechenlogik. */

export interface DividerResult {
  outVolts: number;
  currentMa: number;
  p1Mw: number;
  p2Mw: number;
}

export function calculateVoltageDivider(
  inVolts: number,
  r1Ohm: number,
  r2Ohm: number
): DividerResult {
  if (!Number.isFinite(inVolts)) throw new Error('Eingangsspannung ungültig.');
  if (!Number.isFinite(r1Ohm) || r1Ohm <= 0 || !Number.isFinite(r2Ohm) || r2Ohm <= 0) {
    throw new Error('Widerstände müssen größer als 0 Ω sein.');
  }
  const current = inVolts / (r1Ohm + r2Ohm);
  return {
    outVolts: inVolts * (r2Ohm / (r1Ohm + r2Ohm)),
    currentMa: current * 1000,
    p1Mw: current * current * r1Ohm * 1000,
    p2Mw: current * current * r2Ohm * 1000,
  };
}
