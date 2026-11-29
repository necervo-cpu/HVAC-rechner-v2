/** Ventilator-Affinitätsgesetze. Reine Rechenlogik. */

export interface FanAffinityResult {
  factor: number;
  flowM3h: number;
  pressurePa: number;
  powerW: number;
  powerChangePercent: number;
}

export function calculateFanAffinity(
  n1: number,
  n2: number,
  flow1M3h: number,
  pressure1Pa: number,
  power1W: number
): FanAffinityResult {
  if (!Number.isFinite(n1) || n1 <= 0 || !Number.isFinite(n2) || n2 <= 0)
    throw new Error('Drehzahl bzw. Frequenz muss größer als 0 sein.');
  for (const [v, label] of [
    [flow1M3h, 'Volumenstrom'],
    [pressure1Pa, 'Druck'],
    [power1W, 'Leistung'],
  ] as const) {
    if (!Number.isFinite(v) || v <= 0) throw new Error(`${label} muss größer als 0 sein.`);
  }
  const k = n2 / n1;
  return {
    factor: k,
    flowM3h: flow1M3h * k,
    pressurePa: pressure1Pa * k * k,
    powerW: power1W * k ** 3,
    powerChangePercent: (k ** 3 - 1) * 100,
  };
}
