import { describe, expect, it } from 'vitest';
import { calculateAffinity, powerCurve } from './pumpAffinity';

describe('calculateAffinity', () => {
  it('50 Hz → 40 Hz: 1,60 m³/h, 3,20 m, 51,2 W (−48,8 %)', () => {
    const r = calculateAffinity({
      mode: 'speed',
      from: 50,
      to: 40,
      flowM3h: 2,
      headM: 5,
      powerW: 100,
    });
    expect(r.factor).toBeCloseTo(0.8, 9);
    expect(r.flowM3h).toBeCloseTo(1.6, 9);
    expect(r.headM).toBeCloseTo(3.2, 9);
    expect(r.powerW).toBeCloseTo(51.2, 9);
    expect(r.powerChangePercent).toBeCloseTo(-48.8, 9);
  });
  it('Laufraddurchmesser nutzt dieselben Exponenten', () => {
    const r = calculateAffinity({
      mode: 'diameter',
      from: 150,
      to: 135,
      flowM3h: 10,
      headM: 8,
      powerW: 500,
    });
    expect(r.factor).toBeCloseTo(0.9, 9);
    expect(r.powerW).toBeCloseTo(500 * 0.729, 6);
  });
  it('weist ungültige Eingaben ab', () => {
    expect(() =>
      calculateAffinity({ mode: 'speed', from: 0, to: 40, flowM3h: 2, headM: 5, powerW: 100 })
    ).toThrow();
  });
  it('Leistungskurve läuft kubisch von Faktor 0,3 bis 1,2', () => {
    const c = powerCurve(100);
    expect(c[0].x).toBeCloseTo(0.3, 9);
    expect(c[c.length - 1].x).toBeCloseTo(1.2, 9);
    expect(c[c.length - 1].y).toBeCloseTo(172.8, 6);
  });
  it('Leistungskurve reicht bis zum Zielfaktor', () => {
    const c = powerCurve(100, 1.6);
    expect(c[c.length - 1].x).toBeGreaterThanOrEqual(1.6);
    const low = powerCurve(100, 0.2);
    expect(low[0].x).toBeLessThanOrEqual(0.2);
  });
});
