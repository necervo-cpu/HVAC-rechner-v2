/** Doppelpumpe: Parallel- und Reihenbetrieb an einer quadratischen Anlagenkennlinie. */

export interface DualPumpInput {
  /** Nullförderhöhe der Einzelpumpe in m */
  h0M: number;
  /** Maximaler Förderstrom der Einzelpumpe in m³/h (H = 0) */
  qMaxM3h: number;
  /** Ein Punkt auf der Anlagenkennlinie H = k · Q² */
  q1M3h: number;
  h1M: number;
}

export interface OperatingPoint {
  flowM3h: number;
  headM: number;
}

export interface DualPumpResult {
  /** k der Anlagenkennlinie in m/(m³/h)² */
  k: number;
  single: OperatingPoint;
  parallel: OperatingPoint;
  series: OperatingPoint;
}

/** H(Q) = a · (1 − (Q / b)²) mit a = Höhen-, b = Stromfaktor. */
function intersect(a: number, b: number, k: number): OperatingPoint {
  const q = Math.sqrt(a / (k + a / (b * b)));
  return { flowM3h: q, headM: k * q * q };
}

export function calculateDualPump(i: DualPumpInput): DualPumpResult {
  if (![i.h0M, i.qMaxM3h, i.q1M3h, i.h1M].every((v) => Number.isFinite(v) && v > 0))
    throw new Error('Alle Werte müssen größer als 0 sein.');
  const k = i.h1M / (i.q1M3h * i.q1M3h);
  return {
    k,
    single: intersect(i.h0M, i.qMaxM3h, k),
    parallel: intersect(i.h0M, 2 * i.qMaxM3h, k),
    series: intersect(2 * i.h0M, i.qMaxM3h, k),
  };
}

export function singleCurveH(i: DualPumpInput, q: number): number {
  return i.h0M * (1 - (q / i.qMaxM3h) ** 2);
}

/** Kennlinien für das Diagramm von 0 bis 2 · Q max. */
export function dualPumpCurves(i: DualPumpInput, r: DualPumpResult, steps = 24) {
  const qEnd = i.qMaxM3h * 2;
  const xs = Array.from({ length: steps + 1 }, (_, n) => (qEnd * n) / steps);
  return {
    single: xs.filter((q) => q <= i.qMaxM3h).map((q) => ({ x: q, y: singleCurveH(i, q) })),
    parallel: xs
      .filter((q) => q <= 2 * i.qMaxM3h)
      .map((q) => ({ x: q, y: i.h0M * (1 - (q / (2 * i.qMaxM3h)) ** 2) })),
    // bis qEnd ungekürzt: das Diagramm schneidet am oberen Rand ab (yDomain)
    system: xs.map((q) => ({ x: q, y: r.k * q * q })),
  };
}
