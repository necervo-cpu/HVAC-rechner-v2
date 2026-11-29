import { describe, expect, it } from 'vitest';
import { calculateAirChange } from './airChange';

describe('calculateAirChange', () => {
  it('40 m², 2,5 m, n = 0,5 → V = 100 m³, V̇ = 50 m³/h', () => {
    const r = calculateAirChange({ mode: 'flow', areaM2: 40, heightM: 2.5, rate: 0.5 });
    expect(r.volumeM3).toBeCloseTo(100, 9);
    expect(r.flowM3h).toBeCloseTo(50, 9);
  });

  it('100 m³, 400 m³/h → n = 4,0 1/h', () => {
    const r = calculateAirChange({ mode: 'rate', areaM2: 40, heightM: 2.5, flowM3h: 400 });
    expect(r.rate).toBeCloseTo(4, 9);
  });

  it('ungültige Werte werfen Fehler', () => {
    expect(() => calculateAirChange({ mode: 'flow', areaM2: 0, heightM: 2.5, rate: 1 })).toThrow();
    expect(() => calculateAirChange({ mode: 'flow', areaM2: 10, heightM: -1, rate: 1 })).toThrow();
    expect(() => calculateAirChange({ mode: 'flow', areaM2: 10, heightM: 2.5 })).toThrow();
    expect(() =>
      calculateAirChange({ mode: 'rate', areaM2: 10, heightM: 2.5, flowM3h: 0 })
    ).toThrow();
  });
});
