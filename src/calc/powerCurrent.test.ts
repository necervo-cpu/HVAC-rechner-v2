import { describe, expect, it } from 'vitest';
import { calculatePowerCurrent, nextBreaker } from './powerCurrent';

describe('calculatePowerCurrent', () => {
  it('3~ 400 V, 9 kW, cos φ 1,0 → 12,99 A, LS 16 A', () => {
    const r = calculatePowerCurrent({ mode: 'current', phase: '3ph', cosPhi: 1, powerKw: 9 });
    expect(r.currentA).toBeCloseTo(12.99, 2);
    expect(r.breakerA).toBe(16);
    expect(r.apparentKva).toBeCloseTo(9, 6);
  });

  it('1~ 230 V, 3,68 kW, cos φ 1,0 → 16,0 A, LS 16 A', () => {
    const r = calculatePowerCurrent({ mode: 'current', phase: '1ph', cosPhi: 1, powerKw: 3.68 });
    expect(r.currentA).toBeCloseTo(16, 6);
    expect(r.breakerA).toBe(16);
  });

  it('Rückrichtung 3~: 16 A, cos φ 0,95 → 10,53 kW, S = 11,09 kVA', () => {
    const r = calculatePowerCurrent({ mode: 'power', phase: '3ph', cosPhi: 0.95, currentA: 16 });
    expect(r.powerKw).toBeCloseTo(10.53, 2);
    expect(r.apparentKva).toBeCloseTo(11.09, 2);
  });

  it('Rundung auf nächsten LS: 16,1 A → 20 A, über 63 A → null', () => {
    expect(nextBreaker(16.1)).toBe(20);
    expect(nextBreaker(64)).toBeNull();
  });

  it('ungültige Werte werfen Fehler', () => {
    expect(() =>
      calculatePowerCurrent({ mode: 'current', phase: '1ph', cosPhi: 1, powerKw: 0 })
    ).toThrow();
    expect(() =>
      calculatePowerCurrent({ mode: 'power', phase: '1ph', cosPhi: 1, currentA: -2 })
    ).toThrow();
    expect(() =>
      calculatePowerCurrent({ mode: 'power', phase: '1ph', cosPhi: 0, currentA: 2 })
    ).toThrow();
    expect(() =>
      calculatePowerCurrent({ mode: 'power', phase: '1ph', cosPhi: 1.2, currentA: 2 })
    ).toThrow();
  });
});
