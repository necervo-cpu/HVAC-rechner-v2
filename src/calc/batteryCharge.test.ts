import { describe, expect, it } from 'vitest';
import { calculateBattery, formatDuration } from './batteryCharge';

const base = {
  capacityKwh: 10,
  socPercent: 20,
  targetSocPercent: 100,
  powerKw: 4,
  efficiencyPercent: 100,
};

describe('calculateBattery', () => {
  it('10 kWh, 20 → 100 %, 4 kW, η 100 % → 8,0 kWh, 2 h 00 min', () => {
    const r = calculateBattery({ mode: 'charge', ...base });
    expect(r.storedEnergyKwh).toBeCloseTo(8, 9);
    expect(r.totalMinutes).toBe(120);
    expect(formatDuration(r.totalMinutes)).toBe('2 h 00 min');
  });
  it('Laden mit η 95 % braucht mehr Netzenergie', () => {
    const r = calculateBattery({ mode: 'charge', ...base, efficiencyPercent: 95 });
    expect(r.gridEnergyKwh).toBeCloseTo(8 / 0.95, 9);
    expect(r.totalMinutes).toBe(126);
  });
  it('Entladen 90 → 10 %, 2 kW, η 100 % → 8,0 kWh in 4 h 00 min', () => {
    const r = calculateBattery({
      mode: 'discharge',
      ...base,
      socPercent: 90,
      targetSocPercent: 10,
      powerKw: 2,
    });
    expect(r.storedEnergyKwh).toBeCloseTo(8, 9);
    expect(formatDuration(r.totalMinutes)).toBe('4 h 00 min');
  });
  it('Entladen mit η 95 % liefert weniger nutzbare Energie', () => {
    const r = calculateBattery({
      mode: 'discharge',
      ...base,
      socPercent: 90,
      targetSocPercent: 10,
      powerKw: 2,
      efficiencyPercent: 95,
    });
    expect(r.gridEnergyKwh).toBeCloseTo(7.6, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateBattery({ mode: 'charge', ...base, targetSocPercent: 10 })).toThrow();
    expect(() => calculateBattery({ mode: 'discharge', ...base })).toThrow();
    expect(() => calculateBattery({ mode: 'charge', ...base, powerKw: 0 })).toThrow();
    expect(() => calculateBattery({ mode: 'charge', ...base, capacityKwh: -1 })).toThrow();
    expect(() => calculateBattery({ mode: 'charge', ...base, socPercent: 120 })).toThrow();
    expect(() => calculateBattery({ mode: 'charge', ...base, efficiencyPercent: 0 })).toThrow();
  });
});
