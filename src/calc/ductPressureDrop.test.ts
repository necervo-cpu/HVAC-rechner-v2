import { describe, expect, it } from 'vitest';
import { calculateDuctPressureDrop } from './ductPressureDrop';

const base = { velocityMs: 4, lengthM: 20, diameterMm: 200, bends90: 2 };

describe('calculateDuctPressureDrop', () => {
  it('4 m/s, 20 m, DN 200, 2 Bögen → pdyn 9,6 Pa, Δp ≈ 27,8 Pa', () => {
    const r = calculateDuctPressureDrop(base);
    expect(r.dynamicPa).toBeCloseTo(9.6, 9);
    expect(r.frictionPa).toBeCloseTo(21.12, 2);
    expect(r.fittingsPa).toBeCloseTo(6.72, 2);
    expect(r.totalPa).toBeCloseTo(27.84, 2);
  });
  it('sonstige Formstücke erhöhen den Verlust (ζ = 1,5)', () => {
    expect(calculateDuctPressureDrop({ ...base, otherZeta: 1.5 }).fittingsPa).toBeCloseTo(
      6.72 + 14.4,
      2
    );
  });
  it('ohne Bögen nur Reibung', () => {
    const r = calculateDuctPressureDrop({ ...base, bends90: 0 });
    expect(r.fittingsPa).toBe(0);
    expect(r.totalPa).toBeCloseTo(r.frictionPa, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateDuctPressureDrop({ ...base, velocityMs: 0 })).toThrow();
    expect(() => calculateDuctPressureDrop({ ...base, lengthM: -1 })).toThrow();
    expect(() => calculateDuctPressureDrop({ ...base, diameterMm: 0 })).toThrow();
    expect(() => calculateDuctPressureDrop({ ...base, bends90: 1.5 })).toThrow();
    expect(() => calculateDuctPressureDrop({ ...base, otherZeta: -1 })).toThrow();
  });
});
