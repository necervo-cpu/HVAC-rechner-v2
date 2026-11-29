import { describe, expect, it } from 'vitest';
import { calculateCop } from './copEer';

describe('calculateCop', () => {
  it('10 kW / 2,5 kW, 36 ct → COP 4,00 ok, 9,0 ct/kWh', () => {
    const r = calculateCop(10, 2.5, 36);
    expect(r.cop).toBeCloseTo(4, 9);
    expect(r.status).toBe('ok');
    expect(r.effectivePriceCt).toBeCloseTo(9, 9);
  });
  it('Kontrollwert WP: 7,2 kW / 1,6 kW → COP 4,50, Umweltwärme 5,6 kW (77,8 %)', () => {
    const r = calculateCop(7.2, 1.6, 36);
    expect(r.cop).toBeCloseTo(4.5, 9);
    expect(r.ambientHeatKw).toBeCloseTo(5.6, 9);
    expect(r.ambientSharePercent).toBeCloseTo(77.78, 2);
  });
  it('Grenzen: 2,8 warn, 2,79 critical, 3,99 warn', () => {
    expect(calculateCop(2.8, 1, 35).status).toBe('warn');
    expect(calculateCop(2.79, 1, 35).status).toBe('critical');
    expect(calculateCop(3.99, 1, 35).status).toBe('warn');
  });
  it('EER-Fall: 7 kW Kälte bei 2 kW → 3,5', () => {
    expect(calculateCop(7, 2, 35).cop).toBeCloseTo(3.5, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateCop(0, 1, 35)).toThrow();
    expect(() => calculateCop(5, 0, 35)).toThrow();
    expect(() => calculateCop(5, 1, -1)).toThrow();
  });
});
