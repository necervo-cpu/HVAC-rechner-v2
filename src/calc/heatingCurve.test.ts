import { describe, expect, it } from 'vitest';
import {
  calculateFlowTemp,
  calculateHeatingCurvePoints,
  calculateLambdaFlowTemp,
  evaluateLambdaHeatingCurve,
} from './heatingCurve';

describe('calculateFlowTemp', () => {
  it('Kontrollwerte: S 0,35, TR 20 °C, n 0 → +10 °C: 23,4 · 0 °C: 26,5 · −12 °C: 30,0 °C', () => {
    expect(
      calculateFlowTemp({ outdoorTempC: 10, roomTempC: 20, slope: 0.35, offsetK: 0 })
    ).toBeCloseTo(23.4, 1);
    expect(
      calculateFlowTemp({ outdoorTempC: 0, roomTempC: 20, slope: 0.35, offsetK: 0 })
    ).toBeCloseTo(26.5, 1);
    expect(
      calculateFlowTemp({ outdoorTempC: -12, roomTempC: 20, slope: 0.35, offsetK: 0 })
    ).toBeCloseTo(30.0, 1);
  });
  it('Untergrenze 20 °C und Obergrenze 75 °C greifen', () => {
    expect(calculateFlowTemp({ outdoorTempC: 25, roomTempC: 20, slope: 1, offsetK: -5 })).toBe(20);
    expect(calculateFlowTemp({ outdoorTempC: -20, roomTempC: 22, slope: 2.5, offsetK: 10 })).toBe(
      75
    );
  });
  it('Stützpunkte werden in der Reihenfolge +10, 0, −12, −15 geliefert und steigen', () => {
    const pts = calculateHeatingCurvePoints(20, 1.2, 0);
    expect(pts.map((p) => p.outdoorTempC)).toEqual([10, 0, -12, -15]);
    for (let i = 1; i < pts.length; i++)
      expect(pts[i].flowTempC).toBeGreaterThan(pts[i - 1].flowTempC);
  });
  it('Bereichsgrenzen werden abgefangen', () => {
    expect(() =>
      calculateFlowTemp({ outdoorTempC: 0, roomTempC: 20, slope: 3, offsetK: 0 })
    ).toThrow();
    expect(() =>
      calculateFlowTemp({ outdoorTempC: 0, roomTempC: 20, slope: 1, offsetK: 11 })
    ).toThrow();
    expect(() =>
      calculateFlowTemp({ outdoorTempC: NaN, roomTempC: 20, slope: 1, offsetK: 0 })
    ).toThrow();
  });
});

describe('calculateLambdaFlowTemp', () => {
  it('Kontrollwerte FBH 25/30/35: Stützpunkte und Zwischenwerte', () => {
    const base = { warmPointC: 25, midPointC: 30, coldPointC: 35, offsetK: 0 };
    expect(calculateLambdaFlowTemp({ ...base, outdoorTempC: 22 })).toBe(25.0);
    expect(calculateLambdaFlowTemp({ ...base, outdoorTempC: 11 })).toBe(27.5);
    expect(calculateLambdaFlowTemp({ ...base, outdoorTempC: 0 })).toBe(30.0);
    expect(calculateLambdaFlowTemp({ ...base, outdoorTempC: -11 })).toBe(32.5);
    expect(calculateLambdaFlowTemp({ ...base, outdoorTempC: -22 })).toBe(35.0);
  });

  it('Kontrollwerte Heizkörper 35/45/55 und Offset +1,5 K', () => {
    expect(
      calculateLambdaFlowTemp({
        outdoorTempC: 11,
        warmPointC: 35,
        midPointC: 45,
        coldPointC: 55,
        offsetK: 0,
      })
    ).toBe(40.0);
    expect(
      calculateLambdaFlowTemp({
        outdoorTempC: -11,
        warmPointC: 35,
        midPointC: 45,
        coldPointC: 55,
        offsetK: 0,
      })
    ).toBe(50.0);
    expect(
      calculateLambdaFlowTemp({
        outdoorTempC: 0,
        warmPointC: 25,
        midPointC: 30,
        coldPointC: 35,
        offsetK: 1.5,
      })
    ).toBe(31.5);
  });

  it('Randwerte außerhalb ±22 °C werden gehalten und Ergebnis auf 15–75 °C begrenzt', () => {
    const base = { warmPointC: 25, midPointC: 30, coldPointC: 35, offsetK: 0 };
    expect(calculateLambdaFlowTemp({ ...base, outdoorTempC: 30 })).toBe(25.0);
    expect(calculateLambdaFlowTemp({ ...base, outdoorTempC: -30 })).toBe(35.0);
    expect(
      calculateLambdaFlowTemp({
        outdoorTempC: 22,
        warmPointC: 15,
        midPointC: 20,
        coldPointC: 25,
        offsetK: -10,
      })
    ).toBe(15.0);
    expect(
      calculateLambdaFlowTemp({
        outdoorTempC: -22,
        warmPointC: 35,
        midPointC: 55,
        coldPointC: 75,
        offsetK: 10,
      })
    ).toBe(75.0);
  });

  it('Heizgrenze (Sommerbetrieb) und Monotonie-Prüfung', () => {
    const summer = evaluateLambdaHeatingCurve({
      outdoorTempC: 18,
      warmPointC: 25,
      midPointC: 30,
      coldPointC: 35,
      offsetK: 0,
      heatingLimitC: 16,
    });
    expect(summer.isSummerMode).toBe(true);
    expect(summer.isMonotonic).toBe(true);

    const nonMonotonic = evaluateLambdaHeatingCurve({
      outdoorTempC: 0,
      warmPointC: 32,
      midPointC: 30,
      coldPointC: 35,
      offsetK: 0,
      heatingLimitC: 16,
    });
    expect(nonMonotonic.isMonotonic).toBe(false);
    expect(nonMonotonic.isSummerMode).toBe(false);
  });

  it('Bereichsgrenzen im Lambda-Modus werden abgefangen', () => {
    const valid = {
      outdoorTempC: 0,
      warmPointC: 25,
      midPointC: 30,
      coldPointC: 35,
      offsetK: 0,
    };
    expect(() => calculateLambdaFlowTemp({ ...valid, warmPointC: 14 })).toThrow();
    expect(() => calculateLambdaFlowTemp({ ...valid, midPointC: 65 })).toThrow();
    expect(() => calculateLambdaFlowTemp({ ...valid, coldPointC: 80 })).toThrow();
    expect(() => calculateLambdaFlowTemp({ ...valid, offsetK: 11 })).toThrow();
    expect(() => calculateLambdaFlowTemp({ ...valid, heatingLimitC: 25 })).toThrow();
  });
});
