/** Kältemittel-Massenstrom aus Kälteleistung und Enthalpiedifferenz. Reine Rechenlogik. */

export interface RefrigerantFlowResult {
  gramsPerSecond: number;
  kgPerHour: number;
}

export function calculateRefrigerantFlow(
  coolingKw: number,
  deltaHKjPerKg: number
): RefrigerantFlowResult {
  if (!Number.isFinite(coolingKw) || coolingKw <= 0)
    throw new Error('Kälteleistung muss größer als 0 kW sein.');
  if (!Number.isFinite(deltaHKjPerKg) || deltaHKjPerKg <= 0)
    throw new Error('Enthalpiedifferenz muss größer als 0 kJ/kg sein.');
  const kgPerS = coolingKw / deltaHKjPerKg;
  return { gramsPerSecond: kgPerS * 1000, kgPerHour: kgPerS * 3600 };
}
