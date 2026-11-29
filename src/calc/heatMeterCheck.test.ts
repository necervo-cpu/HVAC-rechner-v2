import { describe, expect, it } from 'vitest';
import { calculateHeatMeterCheck } from './heatMeterCheck';

describe('calculateHeatMeterCheck', () => {
  it('1000 l/h, 45/35 °C → 11,63 kW; WMZ 11,5 kW → −1,1 % (ok)', () => {
    const r = calculateHeatMeterCheck(11.5, 1000, 45, 35);
    expect(r.calculatedKw).toBeCloseTo(11.63, 9);
    expect(r.deviationKw).toBeCloseTo(-0.13, 9);
    expect(r.deviationPercent).toBeCloseTo(-1.118, 3);
    expect(r.status).toBe('ok');
  });
  it('Ampelgrenzen: 5 % ok, 7 % warn, 12 % critical', () => {
    const calc = 11.63;
    expect(calculateHeatMeterCheck(calc * 1.05, 1000, 45, 35).status).toBe('ok');
    expect(calculateHeatMeterCheck(calc * 1.07, 1000, 45, 35).status).toBe('warn');
    expect(calculateHeatMeterCheck(calc * 0.93, 1000, 45, 35).status).toBe('warn');
    expect(calculateHeatMeterCheck(calc * 1.12, 1000, 45, 35).status).toBe('critical');
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateHeatMeterCheck(10, 0, 45, 35)).toThrow();
    expect(() => calculateHeatMeterCheck(10, 1000, 35, 45)).toThrow();
    expect(() => calculateHeatMeterCheck(-1, 1000, 45, 35)).toThrow();
  });
});
