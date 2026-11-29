/** Kondensatanfall an einem Kühlregister (Feuchte nach Magnus inkl. Eis unter 0 °C). Reine Rechenlogik. */
import { saturationPressureHpa } from './magnus';

export { saturationPressureHpa };

const P_ATM_HPA = 1013.25;
const AIR_DENSITY = 1.2;

/** Absolute Feuchte (Wassergehalt) in g/kg trockene Luft */
export function humidityRatioGPerKg(tempC: number, relHumidity: number): number {
  const pv = (relHumidity / 100) * saturationPressureHpa(tempC);
  return (622 * pv) / (P_ATM_HPA - pv);
}

export interface CondensateInput {
  flowM3h: number;
  inletTempC: number;
  inletRh: number;
  outletTempC: number;
  outletRh: number;
}

export interface CondensateResult {
  x1: number;
  x2: number;
  litersPerHour: number;
  litersPerDay: number;
}

export function calculateCondensate(input: CondensateInput): CondensateResult {
  const { flowM3h, inletTempC, inletRh, outletTempC, outletRh } = input;
  if (!Number.isFinite(flowM3h) || flowM3h <= 0)
    throw new Error('Luftvolumenstrom muss größer als 0 m³/h sein.');
  for (const t of [inletTempC, outletTempC]) {
    if (!Number.isFinite(t) || t < -40 || t > 60)
      throw new Error('Temperaturen zwischen −40 und 60 °C eingeben.');
  }
  for (const rh of [inletRh, outletRh]) {
    if (!Number.isFinite(rh) || rh <= 0 || rh > 100)
      throw new Error('Relative Feuchte zwischen 0 (exklusive) und 100 % eingeben.');
  }
  const x1 = humidityRatioGPerKg(inletTempC, inletRh);
  const x2 = humidityRatioGPerKg(outletTempC, outletRh);
  const litersPerHour = Math.max(0, (flowM3h * AIR_DENSITY * (x1 - x2)) / 1000);
  return { x1, x2, litersPerHour, litersPerDay: litersPerHour * 24 };
}
