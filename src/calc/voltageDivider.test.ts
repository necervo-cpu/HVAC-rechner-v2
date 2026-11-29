import { describe, expect, it } from 'vitest';
import { calculateVoltageDivider } from './voltageDivider';

describe('calculateVoltageDivider', () => {
  it('24 V, 1000 Ω, 1000 Ω → 12,0 V, 12,0 mA, je 144 mW', () => {
    const r = calculateVoltageDivider(24, 1000, 1000);
    expect(r.outVolts).toBeCloseTo(12, 9);
    expect(r.currentMa).toBeCloseTo(12, 9);
    expect(r.p1Mw).toBeCloseTo(144, 6);
    expect(r.p2Mw).toBeCloseTo(144, 6);
  });
  it('24 V auf 10 V: R1 14 kΩ, R2 10 kΩ → 10,0 V', () => {
    expect(calculateVoltageDivider(24, 14000, 10000).outVolts).toBeCloseTo(10, 9);
  });
  it('Verlustleistungen verhalten sich wie die Widerstände', () => {
    const r = calculateVoltageDivider(12, 100, 300);
    expect(r.p2Mw / r.p1Mw).toBeCloseTo(3, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateVoltageDivider(24, 0, 100)).toThrow();
    expect(() => calculateVoltageDivider(24, 100, -5)).toThrow();
    expect(() => calculateVoltageDivider(NaN, 100, 100)).toThrow();
  });
});
