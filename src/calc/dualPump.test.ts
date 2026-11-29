import { describe, expect, it } from 'vitest';
import { calculateDualPump, dualPumpCurves } from './dualPump';

const input = { h0M: 6, qMaxM3h: 8, q1M3h: 4, h1M: 3 };

describe('calculateDualPump', () => {
  it('Parallelbetrieb: Q1 < Q parallel < 2 · Q1 an der Anlagenkennlinie', () => {
    const r = calculateDualPump(input);
    expect(r.parallel.flowM3h).toBeGreaterThan(r.single.flowM3h);
    expect(r.parallel.flowM3h).toBeLessThan(2 * r.single.flowM3h);
  });
  it('Reihenbetrieb erhöht die Förderhöhe, der Förderstrom steigt weniger als √2', () => {
    const r = calculateDualPump(input);
    expect(r.series.headM).toBeGreaterThan(r.single.headM);
    expect(r.series.flowM3h).toBeGreaterThan(r.single.flowM3h);
    expect(r.series.flowM3h).toBeLessThan(r.single.flowM3h * Math.SQRT2);
  });
  it('Schnittpunkte liegen auf Pumpen- und Anlagenkennlinie', () => {
    const r = calculateDualPump(input);
    const hPump = 6 * (1 - (r.single.flowM3h / 8) ** 2);
    expect(r.single.headM).toBeCloseTo(hPump, 9);
    const hPar = 6 * (1 - (r.parallel.flowM3h / 16) ** 2);
    expect(r.parallel.headM).toBeCloseTo(hPar, 9);
    expect(r.parallel.headM).toBeCloseTo(r.k * r.parallel.flowM3h ** 2, 9);
  });
  it('liegt der Punkt auf der Pumpenkennlinie, bleibt er der Einzelbetriebspunkt', () => {
    const h1 = 6 * (1 - (4 / 8) ** 2);
    const r = calculateDualPump({ ...input, h1M: h1 });
    expect(r.single.flowM3h).toBeCloseTo(4, 9);
    expect(r.single.headM).toBeCloseTo(h1, 9);
  });
  it('weist ungültige Eingaben ab und liefert Kennlinienpunkte', () => {
    expect(() => calculateDualPump({ ...input, q1M3h: 0 })).toThrow();
    const c = dualPumpCurves(input, calculateDualPump(input));
    expect(c.single.length).toBeGreaterThan(5);
    expect(c.parallel.length).toBeGreaterThan(c.single.length);
  });
});
