import { describe, expect, it } from 'vitest';
import { airDensityKgM3, calculateAirDensity } from './airDensity';

describe('calculateAirDensity', () => {
  it('20 °C, 0 m → ca. 1,204 kg/m³, Faktor 1,003', () => {
    const r = calculateAirDensity(20, 0);
    expect(r.pressurePa).toBeCloseTo(101325, 6);
    expect(r.densityKgM3).toBeCloseTo(1.204, 3);
    expect(r.factorVsNorm).toBeCloseTo(1.0034, 3);
  });
  it('0 °C, 0 m → 1,292 kg/m³', () => {
    expect(calculateAirDensity(0, 0).densityKgM3).toBeCloseTo(1.292, 3);
  });
  it('500 m und 20 °C → ca. 1,134 kg/m³ (Druck 954,6 hPa)', () => {
    const r = calculateAirDensity(20, 500);
    expect(r.pressurePa / 100).toBeCloseTo(954.6, 1);
    expect(r.densityKgM3).toBeCloseTo(1.134, 3);
  });
  it('Dichte sinkt mit Temperatur und Höhe', () => {
    expect(airDensityKgM3(40, 0)).toBeLessThan(airDensityKgM3(20, 0));
    expect(airDensityKgM3(20, 1500)).toBeLessThan(airDensityKgM3(20, 0));
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateAirDensity(NaN, 0)).toThrow();
    expect(() => calculateAirDensity(20, -1)).toThrow();
    expect(() => calculateAirDensity(-273.15, 0)).toThrow();
  });
});
