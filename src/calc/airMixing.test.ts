import { describe, expect, it } from 'vitest';
import { calculateAirMixing } from './airMixing';

describe('calculateAirMixing', () => {
  it('500 m³/h bei 0 °C + 1500 m³/h bei 20 °C → 15,0 °C, 2000 m³/h, 25 % / 75 %', () => {
    const r = calculateAirMixing(500, 0, 1500, 20);
    expect(r.mixTempC).toBeCloseTo(15, 9);
    expect(r.totalM3h).toBe(2000);
    expect(r.share1Percent).toBeCloseTo(25, 9);
    expect(r.share2Percent).toBeCloseTo(75, 9);
  });
  it('gleiche Mengen → arithmetisches Mittel', () => {
    expect(calculateAirMixing(1000, -10, 1000, 22).mixTempC).toBeCloseTo(6, 9);
  });
  it('ein Strom 0 → Temperatur des anderen', () => {
    expect(calculateAirMixing(0, 5, 800, 21).mixTempC).toBeCloseTo(21, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateAirMixing(0, 5, 0, 21)).toThrow();
    expect(() => calculateAirMixing(-1, 5, 100, 21)).toThrow();
    expect(() => calculateAirMixing(100, NaN, 100, 21)).toThrow();
  });
});
