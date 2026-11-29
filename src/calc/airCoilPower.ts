/** Luft-Register: Leistung oder Austrittstemperatur (Q = V̇ · 0,34 · ΔT). Reine Rechenlogik. */

export type CoilMode = 'power' | 'outlet';
export type CoilDirection = 'heating' | 'cooling';

const FACTOR = 0.34;
const ABS_ZERO_C = -273.15;

export interface CoilResult {
  powerKw: number;
  outletTempC: number;
  direction: CoilDirection;
}

export function coilPower(flowM3h: number, inletC: number, outletC: number): CoilResult {
  if (!Number.isFinite(flowM3h) || flowM3h <= 0)
    throw new Error('Volumenstrom muss größer als 0 m³/h sein.');
  if (![inletC, outletC].every(Number.isFinite)) throw new Error('Temperaturen ungültig.');
  if (inletC <= ABS_ZERO_C || outletC <= ABS_ZERO_C)
    throw new Error('Temperaturen müssen über dem absoluten Nullpunkt (−273,15 °C) liegen.');
  if (inletC === outletC)
    throw new Error('Ein- und Austrittstemperatur sind gleich, keine Leistung.');
  return {
    powerKw: (flowM3h * FACTOR * Math.abs(outletC - inletC)) / 1000,
    outletTempC: outletC,
    direction: outletC > inletC ? 'heating' : 'cooling',
  };
}

export function coilOutlet(
  flowM3h: number,
  inletC: number,
  powerKw: number,
  direction: CoilDirection
): CoilResult {
  if (!Number.isFinite(flowM3h) || flowM3h <= 0)
    throw new Error('Volumenstrom muss größer als 0 m³/h sein.');
  if (!Number.isFinite(inletC) || inletC <= ABS_ZERO_C)
    throw new Error('Eintrittstemperatur ungültig.');
  if (!Number.isFinite(powerKw) || powerKw <= 0)
    throw new Error('Leistung muss größer als 0 kW sein.');
  const delta = (powerKw * 1000) / (flowM3h * FACTOR);
  const outletTempC = direction === 'heating' ? inletC + delta : inletC - delta;
  if (!Number.isFinite(outletTempC) || outletTempC <= ABS_ZERO_C)
    throw new Error('Berechnete Austrittstemperatur liegt unter dem absoluten Nullpunkt.');
  return {
    powerKw,
    outletTempC,
    direction,
  };
}
