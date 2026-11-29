import { describe, expect, it } from 'vitest';
import { calculateSensorTolerance, rtdSlopeOhmPerK, toleranceKelvin } from './sensorTolerance';

describe('calculateSensorTolerance', () => {
  it('Klasse B bei 100 °C → ±0,80 K', () => {
    expect(calculateSensorTolerance('PT100', 'B', 100).toleranceK).toBeCloseTo(0.8, 9);
  });
  it('Klasse AA bei 0 °C → ±0,10 K, Klasse A bei 0 °C → ±0,15 K, Klasse B bei 0 °C → ±0,30 K', () => {
    expect(toleranceKelvin('AA', 0)).toBeCloseTo(0.1, 9);
    expect(toleranceKelvin('A', 0)).toBeCloseTo(0.15, 9);
    expect(toleranceKelvin('B', 0)).toBeCloseTo(0.3, 9);
  });
  it('Toleranz ist symmetrisch zu |t|: B bei −30 °C = 0,45 K', () => {
    expect(toleranceKelvin('B', -30)).toBeCloseTo(0.45, 9);
  });
  it('Pt100 bei 0 °C: ±0,3 K entspricht ca. ±0,117 Ω (0,3908 Ω/K)', () => {
    const r = calculateSensorTolerance('PT100', 'B', 0);
    expect(r.slopeOhmPerK).toBeCloseTo(0.39083, 5);
    expect(r.toleranceOhm).toBeCloseTo(0.1172, 3);
  });
  it('Pt100 bei 100 °C: Steigung 0,3793 Ω/K (138,51 − 100)/100 ist der Mittelwert, lokal 0,379', () => {
    expect(rtdSlopeOhmPerK('PT100', 100)).toBeCloseTo(0.37928, 4);
  });
  it('Pt1000 hat die zehnfachen Ohm-Werte', () => {
    expect(calculateSensorTolerance('PT1000', 'B', 100).toleranceOhm).toBeCloseTo(
      calculateSensorTolerance('PT100', 'B', 100).toleranceOhm * 10,
      9
    );
  });
  it('Steigung bei −30 °C ist größer als bei 0 °C (Kennlinie flacht zu hohen Temperaturen ab)', () => {
    expect(rtdSlopeOhmPerK('PT100', -30)).toBeGreaterThan(rtdSlopeOhmPerK('PT100', 0));
    expect(rtdSlopeOhmPerK('PT100', -30)).toBeCloseTo(0.4, 1);
  });
  it('prüft IEC-60751-Gültigkeitsbereiche je Klasse (AA: −50…250, A: −100…450, B: −196…600 °C)', () => {
    expect(calculateSensorTolerance('PT100', 'AA', 250).inClassRange).toBe(true);
    const outAa = calculateSensorTolerance('PT100', 'AA', 260);
    expect(outAa.inClassRange).toBe(false);
    expect(outAa.rangeWarning).toContain('AA');

    expect(calculateSensorTolerance('PT100', 'A', -100).inClassRange).toBe(true);
    expect(calculateSensorTolerance('PT100', 'A', -110).inClassRange).toBe(false);

    expect(calculateSensorTolerance('PT1000', 'B', 600).inClassRange).toBe(true);
    expect(calculateSensorTolerance('PT1000', 'B', 650).inClassRange).toBe(false);
  });
  it('ungültige Temperatur wirft Fehler', () => {
    expect(() => calculateSensorTolerance('PT100', 'B', NaN)).toThrow();
    expect(() => calculateSensorTolerance('PT100', 'B', 900)).toThrow();
  });
});
