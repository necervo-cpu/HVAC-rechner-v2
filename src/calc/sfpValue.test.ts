import { describe, expect, it } from 'vitest';
import { calculateSfp } from './sfpValue';

describe('calculateSfp', () => {
  it('100 W, 360 m³/h → 1000 W/(m³/s), 0,278 Wh/m³, SFP 3, ok', () => {
    const r = calculateSfp(100, 360);
    expect(r.sfp).toBeCloseTo(1000, 9);
    expect(r.whPerM3).toBeCloseTo(0.2778, 4);
    expect(r.sfpClass).toBe(3);
    expect(r.status).toBe('ok');
  });
  it('Klassengrenzen nach DIN EN 16798-3 (≤ Grenzwert): 500 → 1, 501 → 2, 750 → 2, 4500 → 6, 4501 → 7', () => {
    const cls = (sfp: number) => calculateSfp(sfp * 10, 36000).sfpClass; // V̇ = 10 m³/s → P = SFP · 10
    expect([500, 501, 750, 751, 1250, 1251, 2000, 2001, 3000, 3001, 4500, 4501].map(cls)).toEqual([
      1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7,
    ]);
  });
  it('Status: SFP 4 und 5 warn, 6 und 7 critical', () => {
    expect(calculateSfp(1500 * 10, 36000).status).toBe('warn');
    expect(calculateSfp(2500 * 10, 36000).status).toBe('warn');
    expect(calculateSfp(3500 * 10, 36000).status).toBe('critical');
    expect(calculateSfp(5000 * 10, 36000).status).toBe('critical');
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateSfp(0, 360)).toThrow();
    expect(() => calculateSfp(100, 0)).toThrow();
    expect(() => calculateSfp(NaN, 360)).toThrow();
  });
});
