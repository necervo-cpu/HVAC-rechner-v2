/** Befeuchtungs- und Entfeuchtungsleistung (Magnus inkl. Eis unter 0 °C). Reine Rechenlogik. */
import { saturationPressureHpa } from './magnus';

export { saturationPressureHpa };

export const AIR_PRESSURE_HPA = 1013.25;
export const AIR_DENSITY_KG_M3 = 1.2;

/** Absolute Feuchte x in g Wasser je kg trockener Luft. */
export function absoluteHumidityGPerKg(
  tempC: number,
  rhPercent: number,
  pressureHpa = AIR_PRESSURE_HPA
): number {
  const pv = (rhPercent / 100) * saturationPressureHpa(tempC);
  return (622 * pv) / (pressureHpa - pv);
}

export type HumidificationMode = 'humidify' | 'dehumidify' | 'none';

export interface HumidificationResult {
  x1: number;
  x2: number;
  /** Wasser-/Dampfmenge in kg/h: positiv = Befeuchten, negativ = Entfeuchten */
  massKgH: number;
  mode: HumidificationMode;
}

export function calculateHumidification(
  flowM3h: number,
  t1C: number,
  rh1Percent: number,
  t2C: number,
  rh2Percent: number
): HumidificationResult {
  if (!Number.isFinite(flowM3h) || flowM3h <= 0)
    throw new Error('Volumenstrom muss größer als 0 m³/h sein.');
  for (const t of [t1C, t2C])
    if (!Number.isFinite(t) || t < -40 || t > 60)
      throw new Error('Temperaturen müssen zwischen −40 und 60 °C liegen.');
  for (const rh of [rh1Percent, rh2Percent])
    if (!Number.isFinite(rh) || rh < 0 || rh > 100)
      throw new Error('Relative Feuchte muss zwischen 0 und 100 % liegen.');
  const x1 = absoluteHumidityGPerKg(t1C, rh1Percent);
  const x2 = absoluteHumidityGPerKg(t2C, rh2Percent);
  const massKgH = (flowM3h * AIR_DENSITY_KG_M3 * (x2 - x1)) / 1000;
  const mode: HumidificationMode =
    Math.abs(massKgH) < 1e-9 ? 'none' : massKgH > 0 ? 'humidify' : 'dehumidify';
  return { x1, x2, massKgH: mode === 'none' ? 0 : massKgH, mode };
}
