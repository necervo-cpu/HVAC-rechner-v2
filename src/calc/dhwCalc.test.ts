import { describe, expect, it } from 'vitest';
import { calculateDhw } from './dhwCalc';

describe('calculateDhw', () => {
  it('200 l, 55 °C, 10 °C kalt, 40 °C Zapf → 300 l, 7 Duschvorgänge', () => {
    const r = calculateDhw(200, 55, 10, 40);
    expect(r.mixedLiters).toBeCloseTo(300, 9);
    expect(r.showers).toBe(7);
  });
  it('Standardwerte 50/10/40: 200 l → 266,7 l, 6 Duschvorgänge', () => {
    const r = calculateDhw(200, 50, 10, 40);
    expect(r.mixedLiters).toBeCloseTo(266.67, 2);
    expect(r.showers).toBe(6);
  });
  it('Speicher = Zapftemperatur → keine Streckung', () => {
    expect(calculateDhw(150, 40, 10, 40).mixedLiters).toBeCloseTo(150, 9);
  });
  it('genau 40 l ergeben einen Duschvorgang', () => {
    expect(calculateDhw(40, 40, 10, 40).showers).toBe(1);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateDhw(0, 50, 10, 40)).toThrow();
    expect(() => calculateDhw(200, 50, 40, 40)).toThrow();
    expect(() => calculateDhw(200, 35, 10, 40)).toThrow();
    expect(() => calculateDhw(200, NaN, 10, 40)).toThrow();
  });
});
