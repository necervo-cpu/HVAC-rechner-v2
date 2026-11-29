import { describe, expect, it } from 'vitest';
import { CIRCULATION_STANDARDS, calculateCirculationLoss } from './circulationLoss';

describe('calculateCirculationLoss', () => {
  it('20 m, 10 W/m, 12 h/Tag, 365 d → 200 W, 876 kWh/a', () => {
    const r = calculateCirculationLoss(20, 10, 12, 12);
    expect(r.watt).toBeCloseTo(200, 9);
    expect(r.kwhPerYear).toBeCloseTo(876, 9);
    expect(r.euroPerYear).toBeCloseTo(105.12, 9);
  });
  it('24 h Dauerbetrieb verdoppelt den Wert von 12 h', () => {
    const r = calculateCirculationLoss(20, 10, 12, 12);
    expect(r.continuousKwhPerYear).toBeCloseTo(1752, 9);
  });
  it('Dämmstandards: 7, 12 und 22 W/m', () => {
    expect(CIRCULATION_STANDARDS.good.wattPerM).toBe(7);
    expect(CIRCULATION_STANDARDS.medium.wattPerM).toBe(12);
    expect(CIRCULATION_STANDARDS.bad.wattPerM).toBe(22);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateCirculationLoss(0, 10, 12, 12)).toThrow();
    expect(() => calculateCirculationLoss(20, 10, 25, 12)).toThrow();
    expect(() => calculateCirculationLoss(20, 10, 12, 0)).toThrow();
  });
});
