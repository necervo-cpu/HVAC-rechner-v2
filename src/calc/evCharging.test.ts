import { describe, expect, it } from 'vitest';
import { calculateEvCharging } from './evCharging';

describe('calculateEvCharging', () => {
  it('60 kWh, 20 → 80 %, 11 kW, 0 % Verlust → 36 kWh, 3 h 16 min', () => {
    const r = calculateEvCharging(60, 20, 80, 11, 18, 0);
    expect(r.batteryKwh).toBeCloseTo(36, 9);
    expect(r.gridKwh).toBeCloseTo(36, 9);
    expect(r.text).toBe('3 h 16 min');
    expect(r.rangeKm).toBeCloseTo(200, 9);
    expect(r.kmPerHour).toBeCloseTo(61.1, 1);
  });
  it('10 % Verlust: Netzenergie 40 kWh, Ladezeit 3,64 h', () => {
    const r = calculateEvCharging(60, 20, 80, 11, 18, 10);
    expect(r.gridKwh).toBeCloseTo(40, 9);
    expect(r.hours).toBeCloseTo(3.636, 3);
  });
  it('22 kW lädt doppelt so schnell wie 11 kW', () => {
    expect(calculateEvCharging(60, 20, 80, 22, 18, 10).hours).toBeCloseTo(
      calculateEvCharging(60, 20, 80, 11, 18, 10).hours / 2,
      9
    );
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateEvCharging(60, 80, 20, 11, 18, 10)).toThrow();
    expect(() => calculateEvCharging(60, 20, 80, 0, 18, 10)).toThrow();
    expect(() => calculateEvCharging(60, 20, 80, 11, 18, 100)).toThrow();
    expect(() => calculateEvCharging(0, 20, 80, 11, 18, 10)).toThrow();
  });
});
