import { describe, expect, it } from 'vitest';
import { calculatePumpPower } from './pumpPower';

describe('calculatePumpPower', () => {
  it('2,0 m³/h, 4,0 m, η 50 % → Phyd ≈ 21,8 W, Pel ≈ 43,6 W', () => {
    const r = calculatePumpPower(2, 4, 'm', 50, 4000, 35);
    expect(r.hydraulicW).toBeCloseTo(21.8, 1);
    expect(r.electricW).toBeCloseTo(43.6, 1);
  });
  it('Jahreskosten: 43,6 W · 4000 h · 35 ct ≈ 61,04 €', () => {
    const r = calculatePumpPower(2, 4, 'm', 50, 4000, 35);
    expect(r.annualKwh).toBeCloseTo(174.4, 1);
    expect(r.annualCost).toBeCloseTo(61.04, 1);
  });
  it('Förderhöhe in mbar: 392,3 mbar ≈ 4,0 m', () => {
    const r = calculatePumpPower(2, 392.266, 'mbar', 50, 4000, 35);
    expect(r.headM).toBeCloseTo(4, 3);
    expect(r.electricW).toBeCloseTo(43.6, 1);
  });
  it('kleinerer Wirkungsgrad erhöht die elektrische Leistung', () => {
    expect(calculatePumpPower(2, 4, 'm', 25, 4000, 35).electricW).toBeCloseTo(87.2, 1);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculatePumpPower(0, 4, 'm', 50, 4000, 35)).toThrow();
    expect(() => calculatePumpPower(2, 0, 'm', 50, 4000, 35)).toThrow();
    expect(() => calculatePumpPower(2, 4, 'm', 0, 4000, 35)).toThrow();
    expect(() => calculatePumpPower(2, 4, 'm', 50, 0, 35)).toThrow();
    expect(() => calculatePumpPower(2, 4, 'm', 50, 4000, -1)).toThrow();
    expect(() => calculatePumpPower(2, 4, 'x' as never, 50, 4000, 35)).toThrow();
  });
});
