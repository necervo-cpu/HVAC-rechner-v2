/** Pumpen-Affinitätsgesetze. Reine Rechenlogik. */

export type AffinityMode = 'speed' | 'diameter';

export interface AffinityInput {
  mode: AffinityMode;
  /** Ausgangs- und Zielwert von Drehzahl bzw. Frequenz oder Laufraddurchmesser */
  from: number;
  to: number;
  flowM3h: number;
  headM: number;
  powerW: number;
}

export interface AffinityResult {
  factor: number;
  flowM3h: number;
  headM: number;
  powerW: number;
  powerChangePercent: number;
}

export function calculateAffinity(i: AffinityInput): AffinityResult {
  if (!Number.isFinite(i.from) || i.from <= 0 || !Number.isFinite(i.to) || i.to <= 0)
    throw new Error('Ausgangs- und Zielwert müssen größer als 0 sein.');
  if (![i.flowM3h, i.headM, i.powerW].every((v) => Number.isFinite(v) && v > 0))
    throw new Error('Förderstrom, Förderhöhe und Leistung müssen größer als 0 sein.');
  const k = i.to / i.from;
  const powerW = i.powerW * k ** 3;
  return {
    factor: k,
    flowM3h: i.flowM3h * k,
    headM: i.headM * k ** 2,
    powerW,
    powerChangePercent: (k ** 3 - 1) * 100,
  };
}

/**
 * Kubische Leistungskurve P(f) = P₁ · f³, Standard f von 0,3 bis 1,2. Mit `targetFactor`
 * wird der Bereich so erweitert, dass auch der Zielpunkt auf der Kurve liegt.
 */
export function powerCurve(powerW: number, targetFactor?: number, steps = 18) {
  const lo =
    targetFactor !== undefined && targetFactor > 0 ? Math.min(0.3, targetFactor * 0.9) : 0.3;
  const hi =
    targetFactor !== undefined && targetFactor > 0 ? Math.max(1.2, targetFactor * 1.1) : 1.2;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const f = lo + ((hi - lo) * i) / steps;
    return { x: f, y: powerW * f ** 3 };
  });
}
