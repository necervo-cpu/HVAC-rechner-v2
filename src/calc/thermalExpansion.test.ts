import { describe, expect, it } from 'vitest';
import { calculateThermalExpansion } from './thermalExpansion';

describe('calculateThermalExpansion', () => {
  it('Kupfer, 10 m, ΔT 50 K → 8,25 mm', () => {
    const r = calculateThermalExpansion('copper', 10, 50);
    expect(r.deltaLmm).toBeCloseTo(8.25, 9);
    expect(r.steelDeltaLmm).toBeCloseTo(6, 9);
    expect(r.factorVsSteel).toBeCloseTo(1.375, 9);
  });
  it('PE-X dehnt sich ca. 11,7-mal stärker aus als C-Stahl: 10 m, 50 K → 70 mm', () => {
    const r = calculateThermalExpansion('pex', 10, 50);
    expect(r.deltaLmm).toBeCloseTo(70, 9);
    expect(r.factorVsSteel).toBeCloseTo(11.667, 3);
  });
  it('C-Stahl ist sein eigener Referenzwert', () => {
    expect(calculateThermalExpansion('steel', 5, 20).factorVsSteel).toBeCloseTo(1, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateThermalExpansion('copper', 0, 50)).toThrow();
    expect(() => calculateThermalExpansion('copper', 10, 0)).toThrow();
    expect(() => calculateThermalExpansion('x' as never, 10, 50)).toThrow();
  });
});
