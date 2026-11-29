import { describe, expect, it } from 'vitest';
import { calculatePwm, pwmWaveform } from './pwmCalc';

describe('calculatePwm', () => {
  it('24 V, 100 Hz, 25 % → T 10 ms, t_on 2,5 ms, t_off 7,5 ms, U_avg 6,0 V', () => {
    const r = calculatePwm(24, 100, 25);
    expect(r.periodMs).toBeCloseTo(10, 9);
    expect(r.onMs).toBeCloseTo(2.5, 9);
    expect(r.offMs).toBeCloseTo(7.5, 9);
    expect(r.avgVoltage).toBeCloseTo(6, 9);
  });
  it('Grenzen: 0 % → 0 V, 100 % → Spitzenspannung', () => {
    expect(calculatePwm(10, 1000, 0).avgVoltage).toBe(0);
    expect(calculatePwm(10, 1000, 100).avgVoltage).toBe(10);
    expect(calculatePwm(10, 1000, 100).offMs).toBe(0);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculatePwm(0, 100, 50)).toThrow();
    expect(() => calculatePwm(24, 0, 50)).toThrow();
    expect(() => calculatePwm(24, 100, 101)).toThrow();
  });
});

describe('pwmWaveform', () => {
  it('liefert über zwei Perioden Werte nur bei 0 oder Spitzenspannung und endet bei 2·T', () => {
    const pts = pwmWaveform(24, 10, 25);
    for (const p of pts) expect([0, 24]).toContain(p.y);
    expect(pts[0].x).toBe(0);
    expect(pts[pts.length - 1].x).toBeCloseTo(20, 9);
    expect(pts.some((p) => Math.abs(p.x - 2.5) < 1e-9 && p.y === 24)).toBe(true);
  });
  it('Tastgrad 100 % ist eine Linie auf Spitzenspannung', () => {
    expect(pwmWaveform(5, 10, 100).every((p) => p.y === 5)).toBe(true);
  });
  it('X-Koordinaten sind über mehrere Perioden streng monoton steigend', () => {
    for (const duty of [10, 50, 99.8]) {
      const pts = pwmWaveform(24, 10, duty, 2);
      for (let i = 1; i < pts.length; i++) {
        expect(pts[i].x).toBeGreaterThanOrEqual(pts[i - 1].x);
      }
      expect(pts[pts.length - 1].x).toBeCloseTo(20, 9);
    }
  });
});
