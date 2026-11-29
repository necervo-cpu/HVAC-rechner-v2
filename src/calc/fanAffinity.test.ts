import { describe, expect, it } from 'vitest';
import { calculateFanAffinity } from './fanAffinity';

describe('calculateFanAffinity', () => {
  it('50 → 25 Hz, 1000 m³/h, 200 Pa, 400 W → 500 m³/h, 50 Pa, 50 W (−87,5 %)', () => {
    const r = calculateFanAffinity(50, 25, 1000, 200, 400);
    expect(r.factor).toBe(0.5);
    expect(r.flowM3h).toBeCloseTo(500, 9);
    expect(r.pressurePa).toBeCloseTo(50, 9);
    expect(r.powerW).toBeCloseTo(50, 9);
    expect(r.powerChangePercent).toBeCloseTo(-87.5, 9);
  });
  it('Drehzahl erhöhen: 1000 → 1200 1/min → +72,8 % Leistung', () => {
    const r = calculateFanAffinity(1000, 1200, 1000, 200, 400);
    expect(r.flowM3h).toBeCloseTo(1200, 9);
    expect(r.pressurePa).toBeCloseTo(288, 9);
    expect(r.powerChangePercent).toBeCloseTo(72.8, 6);
  });
  it('gleiche Drehzahl ändert nichts', () => {
    const r = calculateFanAffinity(50, 50, 800, 150, 300);
    expect(r.powerW).toBeCloseTo(300, 9);
    expect(r.powerChangePercent).toBeCloseTo(0, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateFanAffinity(0, 25, 1000, 200, 400)).toThrow();
    expect(() => calculateFanAffinity(50, -1, 1000, 200, 400)).toThrow();
    expect(() => calculateFanAffinity(50, 25, 0, 200, 400)).toThrow();
    expect(() => calculateFanAffinity(50, 25, 1000, NaN, 400)).toThrow();
  });
});
