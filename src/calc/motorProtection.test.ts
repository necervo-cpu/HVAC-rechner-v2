import { describe, expect, it } from 'vitest';
import { calculateMotor } from './motorProtection';

const base = {
  powerKw: 4,
  grid: '3ph' as const,
  cosPhi: 0.85,
  efficiencyPercent: 88,
  start: 'direct' as const,
};

describe('calculateMotor', () => {
  it('3~ 400 V, 4,0 kW, cos φ 0,85, η 88 % → In ≈ 7,72 A, Direktanlauf ≈ 54,0 A', () => {
    const r = calculateMotor(base);
    expect(r.ratedCurrentA).toBeCloseTo(7.72, 2);
    expect(r.startCurrentA).toBeCloseTo(54.0, 0);
  });
  it('Anlaufarten: Stern-Dreieck 2,5×, Sanftanlauf 3,5×, FU 1,2×', () => {
    const inA = calculateMotor(base).ratedCurrentA;
    expect(calculateMotor({ ...base, start: 'starDelta' }).startCurrentA).toBeCloseTo(inA * 2.5, 9);
    expect(calculateMotor({ ...base, start: 'softStart' }).startCurrentA).toBeCloseTo(inA * 3.5, 9);
    expect(calculateMotor({ ...base, start: 'vfd' }).startCurrentA).toBeCloseTo(inA * 1.2, 9);
  });
  it('1~ 230 V ohne √3: 1,1 kW → ca. 6,3 A', () => {
    const r = calculateMotor({ ...base, powerKw: 1.1, grid: '1ph' });
    expect(r.ratedCurrentA).toBeCloseTo(1100 / (230 * 0.85 * 0.88), 6);
    expect(r.voltageV).toBe(230);
  });
  it('ungültige Eingaben (inkl. Stern-Dreieck bei 1~ 230 V) werfen Fehler', () => {
    expect(() => calculateMotor({ ...base, powerKw: 0 })).toThrow();
    expect(() => calculateMotor({ ...base, cosPhi: 1.1 })).toThrow();
    expect(() => calculateMotor({ ...base, efficiencyPercent: 0 })).toThrow();
    expect(() => calculateMotor({ ...base, grid: '1ph', start: 'starDelta' })).toThrow();
    expect(() => calculateMotor({ ...base, start: 'x' as never })).toThrow();
    expect(() => calculateMotor({ ...base, grid: 'x' as never })).toThrow();
  });
});
