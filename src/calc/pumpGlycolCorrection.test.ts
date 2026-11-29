import { describe, expect, it } from 'vitest';
import { calculateGlycolCorrection } from './pumpGlycolCorrection';

const nominal = { flowM3h: 2, headM: 5, powerW: 100 };

describe('calculateGlycolCorrection', () => {
  it('40 % Glykol bei 0 °C: Leistung steigt um mehr als 10 %, Förderhöhe sinkt', () => {
    const r = calculateGlycolCorrection({ ...nominal, glycolPercent: 40, tempC: 0 });
    expect(r.powerChangePercent).toBeGreaterThan(10);
    expect(r.headM).toBeLessThan(5);
    expect(r.flowM3h).toBeLessThan(2);
  });
  it('Wasser bei 20 °C ändert die Nennwerte praktisch nicht', () => {
    const r = calculateGlycolCorrection({ ...nominal, glycolPercent: 0, tempC: 20 });
    expect(r.headM).toBeCloseTo(5, 6);
    expect(r.powerW).toBeCloseTo(100, 6);
  });
  it('mehr Glykol und kälteres Medium erhöhen die Leistung', () => {
    const a = calculateGlycolCorrection({ ...nominal, glycolPercent: 20, tempC: 20 });
    const b = calculateGlycolCorrection({ ...nominal, glycolPercent: 50, tempC: 20 });
    const c = calculateGlycolCorrection({ ...nominal, glycolPercent: 50, tempC: -10 });
    expect(b.powerW).toBeGreaterThan(a.powerW);
    expect(c.powerW).toBeGreaterThan(b.powerW);
  });
  it('interpoliert zwischen den Stützstellen', () => {
    const lo = calculateGlycolCorrection({ ...nominal, glycolPercent: 30, tempC: 0 });
    const mid = calculateGlycolCorrection({ ...nominal, glycolPercent: 35, tempC: 0 });
    const hi = calculateGlycolCorrection({ ...nominal, glycolPercent: 40, tempC: 0 });
    expect(mid.viscosityMpas).toBeGreaterThan(lo.viscosityMpas);
    expect(mid.viscosityMpas).toBeLessThan(hi.viscosityMpas);
  });
  it('weist ungültige Eingaben und zu niedrige Temperaturen unter Gefrierpunkt ab', () => {
    expect(() => calculateGlycolCorrection({ ...nominal, glycolPercent: 60, tempC: 0 })).toThrow();
    expect(() => calculateGlycolCorrection({ ...nominal, glycolPercent: 0, tempC: -5 })).toThrow();
    expect(() => calculateGlycolCorrection({ ...nominal, glycolPercent: 10, tempC: -10 })).toThrow();
    expect(() => calculateGlycolCorrection({ ...nominal, glycolPercent: 20, tempC: -10 })).toThrow();
    expect(
      calculateGlycolCorrection({ ...nominal, glycolPercent: 25, tempC: -10 }).densityKgL
    ).toBeGreaterThan(1);
    expect(() => calculateGlycolCorrection({ ...nominal, glycolPercent: 30, tempC: 40 })).toThrow();
  });
});
