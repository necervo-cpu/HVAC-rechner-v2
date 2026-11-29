import { describe, expect, it } from 'vitest';
import { calculateCoolingLoad } from './coolingLoad';

const base = { areaM2: 30, heightM: 2.5, level: 'medium' as const, persons: 2, equipmentW: 0 };

describe('calculateCoolingLoad', () => {
  it('30 m², 2,5 m, Standard, 2 Personen → 3,20 kW, 10.919 BTU/h, Klasse 3,5 kW', () => {
    const r = calculateCoolingLoad(base);
    expect(r.volumeM3).toBeCloseTo(75, 9);
    expect(r.totalKw).toBeCloseTo(3.2, 9);
    expect(Math.round(r.btuPerHour)).toBe(10919);
    expect(r.recommendedKw).toBe(3.5);
  });
  it('Stufen: niedrig 30, hoch 55 W/m³', () => {
    expect(calculateCoolingLoad({ ...base, level: 'low', persons: 0 }).totalKw).toBeCloseTo(
      2.25,
      9
    );
    expect(calculateCoolingLoad({ ...base, level: 'high', persons: 0 }).totalKw).toBeCloseTo(
      4.125,
      9
    );
  });
  it('Gerätelast wird addiert; Last genau auf Geräteklasse wählt diese Klasse', () => {
    const r = calculateCoolingLoad({
      ...base,
      persons: 0,
      equipmentW: 0,
      areaM2: 25,
      level: 'low',
      heightM: 2,
    });
    expect(r.totalKw).toBeCloseTo(1.5, 9);
    expect(r.recommendedKw).toBe(2.0);
    expect(calculateCoolingLoad({ ...base, persons: 0, equipmentW: 500 }).totalKw).toBeCloseTo(
      3.5,
      9
    );
    expect(calculateCoolingLoad({ ...base, persons: 0, equipmentW: 500 }).recommendedKw).toBe(3.5);
  });
  it('über 10 kW keine Einzelgeräteklasse', () => {
    expect(calculateCoolingLoad({ ...base, areaM2: 150, level: 'high' }).recommendedKw).toBeNull();
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateCoolingLoad({ ...base, areaM2: 0 })).toThrow();
    expect(() => calculateCoolingLoad({ ...base, persons: -1 })).toThrow();
    expect(() => calculateCoolingLoad({ ...base, equipmentW: -5 })).toThrow();
  });
});
