import { describe, expect, it } from 'vitest';
import { calculateHeatingLoad } from './heatingLoad';

describe('calculateHeatingLoad', () => {
  it('150 m², 60 W/m², 4 Personen → 10,0 kW, Klasse 10 kW', () => {
    const r = calculateHeatingLoad(150, 'standard', 4, true);
    expect(r.baseKw).toBeCloseTo(9, 9);
    expect(r.hotWaterKw).toBeCloseTo(1, 9);
    expect(r.totalKw).toBeCloseTo(10, 9);
    expect(r.recommendedKw).toBe(10);
  });
  it('ohne WW-Zuschlag', () => {
    expect(calculateHeatingLoad(150, 'standard', 4, false).totalKw).toBeCloseTo(9, 9);
  });
  it('alle Standards: 100 m² → 12 / 8,5 / 6 / 4,5 / 3 kW', () => {
    const vals = (['old', 'oldPartial', 'standard', 'new', 'kfw'] as const).map(
      (s) => calculateHeatingLoad(100, s, 0, false).totalKw
    );
    expect(vals).toEqual([12, 8.5, 6, 4.5, 3]);
  });
  it('über 30 kW keine Klasse', () => {
    expect(calculateHeatingLoad(400, 'old', 0, false).recommendedKw).toBeNull();
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateHeatingLoad(0, 'new', 2, true)).toThrow();
    expect(() => calculateHeatingLoad(100, 'xx' as never, 2, true)).toThrow();
    expect(() => calculateHeatingLoad(100, 'new', -1, true)).toThrow();
  });
});
