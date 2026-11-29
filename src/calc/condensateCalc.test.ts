import { describe, expect, it } from 'vitest';
import { calculateCondensate, humidityRatioGPerKg } from './condensateCalc';

describe('calculateCondensate', () => {
  it('1000 m³/h, 28 °C / 60 % → 14 °C / 95 % ≈ 5,6 l/h', () => {
    const r = calculateCondensate({
      flowM3h: 1000,
      inletTempC: 28,
      inletRh: 60,
      outletTempC: 14,
      outletRh: 95,
    });
    expect(r.x1).toBeCloseTo(14.25, 1);
    expect(r.x2).toBeCloseTo(9.44, 2);
    expect(r.litersPerHour).toBeGreaterThan(5);
    expect(r.litersPerHour).toBeLessThan(6);
    expect(r.litersPerDay).toBeCloseTo(r.litersPerHour * 24, 9);
  });
  it('x2 ≥ x1 → 0 l/h', () => {
    const r = calculateCondensate({
      flowM3h: 1000,
      inletTempC: 20,
      inletRh: 40,
      outletTempC: 18,
      outletRh: 95,
    });
    expect(r.litersPerHour).toBe(0);
  });
  it('Referenz: 20 °C / 50 % ≈ 7,24 g/kg (Psychrometrie: 7,26)', () => {
    expect(humidityRatioGPerKg(20, 50)).toBeCloseTo(7.26, 1);
  });
  it('unter 0 °C wird der Sättigungsdampfdruck über Eis verwendet', () => {
    // Eis bei -10 °C: 6,112 * exp((22,46 * -10) / (272,62 - 10)) ≈ 2,60 hPa
    expect(humidityRatioGPerKg(-10, 100)).toBeCloseTo(1.6, 1);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    const ok = { flowM3h: 1000, inletTempC: 28, inletRh: 60, outletTempC: 14, outletRh: 95 };
    expect(() => calculateCondensate({ ...ok, flowM3h: 0 })).toThrow();
    expect(() => calculateCondensate({ ...ok, inletRh: 0 })).toThrow();
    expect(() => calculateCondensate({ ...ok, outletRh: 101 })).toThrow();
    expect(() => calculateCondensate({ ...ok, inletTempC: 80 })).toThrow();
  });
});
