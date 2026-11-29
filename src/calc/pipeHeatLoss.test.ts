import { describe, expect, it } from 'vitest';
import { PIPE_DN_LIST, calculatePipeHeatLoss } from './pipeHeatLoss';

describe('calculatePipeHeatLoss', () => {
  it('gedämmter Verlust liegt bei jeder Nennweite deutlich (< 25 %) unter dem ungedämmten', () => {
    for (const dn of PIPE_DN_LIST) {
      const r = calculatePipeHeatLoss(10, dn, 60, 20, 5000, 12);
      expect(r.insulated.watt).toBeLessThan(0.25 * r.bare.watt);
      expect(r.insulatedSharePercent).toBeLessThan(25);
    }
  });
  it('Praxis: DN 25, 60/20 °C blank ca. 45 W/m, gedämmt ca. 8 W/m', () => {
    const r = calculatePipeHeatLoss(1, 25, 60, 20, 4000, 12);
    expect(r.bare.wattPerM).toBeGreaterThan(40);
    expect(r.bare.wattPerM).toBeLessThan(55);
    expect(r.insulated.wattPerM).toBeGreaterThan(6);
    expect(r.insulated.wattPerM).toBeLessThan(10);
  });
  it('kWh/a und €/a folgen aus Watt, Stunden und Preis', () => {
    const r = calculatePipeHeatLoss(20, 20, 70, 20, 4000, 10);
    expect(r.bare.kwhPerYear).toBeCloseTo((r.bare.watt * 4000) / 1000, 9);
    expect(r.bare.euroPerYear).toBeCloseTo((r.bare.kwhPerYear * 10) / 100, 9);
    expect(r.savingsEuroPerYear).toBeCloseTo(r.bare.euroPerYear - r.insulated.euroPerYear, 9);
  });
  it('Verlust wächst mit der Temperaturdifferenz', () => {
    expect(calculatePipeHeatLoss(10, 32, 80, 20, 4000, 12).insulated.watt).toBeGreaterThan(
      calculatePipeHeatLoss(10, 32, 50, 20, 4000, 12).insulated.watt
    );
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculatePipeHeatLoss(0, 25, 60, 20, 4000, 12)).toThrow();
    expect(() => calculatePipeHeatLoss(10, 25, 20, 20, 4000, 12)).toThrow();
    expect(() => calculatePipeHeatLoss(10, 25, 60, 20, 9000, 12)).toThrow();
    expect(() => calculatePipeHeatLoss(10, 99 as never, 60, 20, 4000, 12)).toThrow();
  });
});
