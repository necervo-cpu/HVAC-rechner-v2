import { describe, expect, it } from 'vitest';
import {
  boilingPointWaterC,
  calculateBarometricAltitude,
  pressureAtAltitudeHpa,
} from './barometricAltitude';

describe('calculateBarometricAltitude', () => {
  it('0 m → 1013,25 hPa, 1,01325 bar, Siedepunkt 100 °C', () => {
    const r = calculateBarometricAltitude(0);
    expect(r.pressureHpa).toBeCloseTo(1013.25, 9);
    expect(r.pressureBar).toBeCloseTo(1.01325, 9);
    expect(r.boilingPointC).toBeCloseTo(100, 1);
    expect(r.percentOfSeaLevel).toBeCloseTo(100, 9);
  });
  it('500 m → ca. 954,6 hPa', () => {
    expect(pressureAtAltitudeHpa(500)).toBeCloseTo(954.6, 1);
  });
  it('1000 m → ca. 898,8 hPa, Siedepunkt ca. 96,7 °C', () => {
    const r = calculateBarometricAltitude(1000);
    expect(r.pressureHpa).toBeCloseTo(898.76, 1);
    expect(r.boilingPointC).toBeGreaterThan(96.3);
    expect(r.boilingPointC).toBeLessThan(97.1);
  });
  it('Druck sinkt monoton mit der Höhe, Siedepunkt ebenfalls', () => {
    const a = calculateBarometricAltitude(0);
    const b = calculateBarometricAltitude(1500);
    const c = calculateBarometricAltitude(3000);
    expect(a.pressureHpa).toBeGreaterThan(b.pressureHpa);
    expect(b.pressureHpa).toBeGreaterThan(c.pressureHpa);
    expect(c.boilingPointC).toBeLessThan(b.boilingPointC);
  });
  it('Siedepunkt bei 500 hPa ≈ 81,3 °C', () => {
    expect(boilingPointWaterC(500)).toBeCloseTo(81.3, 0);
  });
  it('ungültige Höhe wirft Fehler', () => {
    expect(() => calculateBarometricAltitude(-1)).toThrow();
    expect(() => calculateBarometricAltitude(3001)).toThrow();
    expect(() => calculateBarometricAltitude(NaN)).toThrow();
  });
});
