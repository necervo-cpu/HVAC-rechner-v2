import { describe, expect, it } from 'vitest';
import { NORM_DELTA_T, calculateRadiatorPower } from './radiatorPower';

describe('calculateRadiatorPower', () => {
  it('Norm-Übertemperatur 49,83 K', () => {
    expect(NORM_DELTA_T).toBeCloseTo(49.83, 2);
  });
  it('1000 W, 45/35/20 °C, n = 1,3 → ΔT ≈ 19,58 K, Q ≈ 297 W (≈ 29,7 %)', () => {
    const r = calculateRadiatorPower(1000, 45, 35, 20, 1.3);
    expect(r.logDeltaT).toBeCloseTo(19.58, 2);
    expect(r.powerW).toBeGreaterThan(295);
    expect(r.powerW).toBeLessThan(298);
    expect(r.factorPercent).toBeCloseTo(r.powerW / 10, 9);
  });
  it('Normbedingungen 75/65/20 ergeben 100 %', () => {
    const r = calculateRadiatorPower(1000, 75, 65, 20, 1.3);
    expect(r.powerW).toBeCloseTo(1000, 6);
    expect(r.factorPercent).toBeCloseTo(100, 6);
  });
  it('höherer Exponent senkt die Leistung bei niedrigen Temperaturen', () => {
    const a = calculateRadiatorPower(1000, 45, 35, 20, 1.25).powerW;
    const b = calculateRadiatorPower(1000, 45, 35, 20, 1.33).powerW;
    expect(b).toBeLessThan(a);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateRadiatorPower(0, 45, 35, 20, 1.3)).toThrow();
    expect(() => calculateRadiatorPower(1000, 35, 45, 20, 1.3)).toThrow();
    expect(() => calculateRadiatorPower(1000, 45, 20, 20, 1.3)).toThrow();
    expect(() => calculateRadiatorPower(1000, 45, 35, 20, 3)).toThrow();
  });
});
