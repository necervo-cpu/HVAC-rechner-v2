import { describe, expect, it } from 'vitest';
import { calculateEnwg14a, simultaneityFactor } from './enwg14a';

describe('calculateEnwg14a (BNetzA BK6-22-300)', () => {
  it('n = 1 → 4,20 kW', () => {
    expect(calculateEnwg14a(1).minPowerKw).toBeCloseTo(4.2, 9);
  });
  it('n = 2 → 7,56 kW (4,2 + 1 · 0,80 · 4,2)', () => {
    const r = calculateEnwg14a(2);
    expect(r.gzf).toBe(0.8);
    expect(r.minPowerKw).toBeCloseTo(7.56, 9);
  });
  it('n = 3 → 10,50 kW (4,2 + 2 · 0,75 · 4,2)', () => {
    expect(calculateEnwg14a(3).minPowerKw).toBeCloseTo(10.5, 9);
  });
  it('n = 9 → 19,32 kW (4,2 + 8 · 0,45 · 4,2)', () => {
    expect(calculateEnwg14a(9).minPowerKw).toBeCloseTo(19.32, 9);
  });
  it('GZF-Tabelle bis 9 und darüber', () => {
    expect([4, 5, 6, 7, 8, 9, 12].map(simultaneityFactor)).toEqual([
      0.7, 0.65, 0.6, 0.55, 0.5, 0.45, 0.45,
    ]);
  });
  it('Strom je Phase bei 400 V: 7,56 kW → 10,91 A', () => {
    expect(calculateEnwg14a(2).currentPerPhaseA).toBeCloseTo(10.91, 2);
  });
  it('WP > 11 kW skaliert Basiswert mit 0,4 × P_WP', () => {
    const wp15 = calculateEnwg14a(1, 15);
    expect(wp15.largeHeatPump).toBe(true);
    expect(wp15.minPowerKw).toBeCloseTo(6.0, 9);

    const wp15n2 = calculateEnwg14a(2, 15);
    expect(wp15n2.minPowerKw).toBeCloseTo(9.36, 9);

    const wp11 = calculateEnwg14a(1, 11);
    expect(wp11.largeHeatPump).toBe(false);
    expect(wp11.minPowerKw).toBeCloseTo(4.2, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateEnwg14a(0)).toThrow();
    expect(() => calculateEnwg14a(1.5)).toThrow();
    expect(() => calculateEnwg14a(1, -1)).toThrow();
  });
});
