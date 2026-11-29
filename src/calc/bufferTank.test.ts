import { describe, expect, it } from 'vitest';
import { calculateBufferTank } from './bufferTank';

describe('calculateBufferTank', () => {
  it('500 l, 30 → 55 °C, 10 kW → 14,54 kWh, 1 h 27 min', () => {
    const r = calculateBufferTank(500, 30, 55, 10);
    expect(r.energyKwh).toBeCloseTo(14.54, 2);
    expect(r.hours).toBe(1);
    expect(r.minutes).toBe(27);
  });
  it('1000 l, 20 → 60 °C, 20 kW → 46,52 kWh, 2 h 20 min', () => {
    const r = calculateBufferTank(1000, 20, 60, 20);
    expect(r.energyKwh).toBeCloseTo(46.52, 2);
    expect(r.totalMinutes).toBe(140);
  });
  it('ungültige Eingaben (inkl. Temperaturen < 0 oder > 110 °C) werfen Fehler', () => {
    expect(() => calculateBufferTank(0, 30, 55, 10)).toThrow();
    expect(() => calculateBufferTank(500, 55, 30, 10)).toThrow();
    expect(() => calculateBufferTank(500, -5, 55, 10)).toThrow();
    expect(() => calculateBufferTank(500, 30, 120, 10)).toThrow();
    expect(() => calculateBufferTank(500, 30, 55, 0)).toThrow();
    expect(() => calculateBufferTank(500, NaN, 55, 10)).toThrow();
  });
});
