import { describe, expect, it } from 'vitest';
import { calculateUpsRuntime } from './upsRuntime';

describe('calculateUpsRuntime', () => {
  it('24 V, 10 Ah, 100 W, η 100 %, DoD 100 % → 2 h 24 min', () => {
    const r = calculateUpsRuntime(24, 10, 100, 100, 100);
    expect(r.hours).toBeCloseTo(2.4, 9);
    expect(r.text).toBe('2 h 24 min');
    expect(r.hhmm).toBe('02:24');
  });
  it('Praxis: 12 V, 100 Ah, 200 W, η 85 %, DoD 80 % → 4,08 h', () => {
    const r = calculateUpsRuntime(12, 100, 200, 85, 80);
    expect(r.usableWh).toBeCloseTo(816, 6);
    expect(r.hours).toBeCloseTo(4.08, 6);
  });
  it('Laufzeit halbiert sich bei doppelter Last', () => {
    expect(calculateUpsRuntime(24, 10, 200, 85, 80).hours).toBeCloseTo(
      calculateUpsRuntime(24, 10, 100, 85, 80).hours / 2,
      9
    );
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateUpsRuntime(24, 10, 0, 85, 80)).toThrow();
    expect(() => calculateUpsRuntime(24, 0, 100, 85, 80)).toThrow();
    expect(() => calculateUpsRuntime(24, 10, 100, 101, 80)).toThrow();
    expect(() => calculateUpsRuntime(24, 10, 100, 85, 0)).toThrow();
  });
});
