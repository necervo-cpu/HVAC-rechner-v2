import { describe, expect, it } from 'vitest';
import { calculatePowerSupply } from './powerSupply24v';

describe('calculatePowerSupply', () => {
  it('48 W bei 24 V + 25 % Reserve → 2,50 A, Empfehlung 2,5 A, Auslastung 80 % (ok)', () => {
    const r = calculatePowerSupply([{ name: 'Last', count: 1, value: 48, unit: 'W' }], 25);
    expect(r.baseCurrentA).toBeCloseTo(2, 9);
    expect(r.totalCurrentA).toBeCloseTo(2.5, 9);
    expect(r.totalPowerW).toBeCloseTo(60, 9);
    expect(r.recommendedA).toBe(2.5);
    expect(r.utilizationPercent).toBeCloseTo(80, 6);
    expect(r.status).toBe('ok');
  });
  it('mA und W gemischt: 4 × 150 mA + 1 × 24 W = 1,6 A', () => {
    const r = calculatePowerSupply(
      [
        { name: 'Stellantrieb', count: 4, value: 150, unit: 'mA' },
        { name: 'Sensor', count: 1, value: 24, unit: 'W' },
      ],
      0
    );
    expect(r.baseCurrentA).toBeCloseTo(1.6, 9);
    expect(r.recommendedA).toBe(2.5);
  });
  it('Reserve verschiebt die Empfehlung: 2,6 A → 5 A', () => {
    expect(
      calculatePowerSupply([{ name: 'a', count: 1, value: 2600, unit: 'mA' }], 0).recommendedA
    ).toBe(5);
  });
  it('über 20 A gibt es keine Einzelempfehlung (critical)', () => {
    const r = calculatePowerSupply(
      [
        { name: 'a', count: 1, value: 25, unit: 'mA' },
        { name: 'b', count: 1, value: 600, unit: 'W' },
      ],
      25
    );
    expect(r.recommendedA).toBeNull();
    expect(r.status).toBe('critical');
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculatePowerSupply([], 25)).toThrow();
    expect(() =>
      calculatePowerSupply([{ name: 'a', count: 0, value: 5, unit: 'W' }], 25)
    ).toThrow();
    expect(() =>
      calculatePowerSupply([{ name: 'a', count: 1.5, value: 5, unit: 'W' }], 25)
    ).toThrow();
    expect(() =>
      calculatePowerSupply([{ name: 'a', count: 1, value: 5, unit: 'W' }], -1)
    ).toThrow();
  });
});
