import { describe, expect, it } from 'vitest';
import { calculateS0 } from './s0Pulse';

describe('calculateS0', () => {
  it('1000 Imp/kWh, 10 Impulse in 36 s → 1,00 kW (1000 W)', () => {
    const r = calculateS0('count', 1000, 36, 10);
    expect(r.powerKw).toBeCloseTo(1, 9);
    expect(r.powerW).toBeCloseTo(1000, 6);
  });
  it('Intervall: 3,6 s zwischen zwei Impulsen bei 1000 Imp/kWh → 1,0 kW', () => {
    expect(calculateS0('interval', 1000, 3.6).powerKw).toBeCloseTo(1, 9);
  });
  it('2000 Imp/kWh, 7,2 s → 0,25 kW', () => {
    expect(calculateS0('interval', 2000, 7.2).powerKw).toBeCloseTo(0.25, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateS0('interval', 0, 5)).toThrow();
    expect(() => calculateS0('interval', 1000, 0)).toThrow();
    expect(() => calculateS0('count', 1000, 10, 0)).toThrow();
    expect(() => calculateS0('count', 1000, NaN, 5)).toThrow();
  });
});
