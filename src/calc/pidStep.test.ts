import { describe, expect, it } from 'vitest';
import { calculatePidStep } from './pidStep';

describe('calculatePidStep', () => {
  it('Heizen, Soll 22, Ist 20, Xp 4 → e = 2, 50 %, 5,0 V, 12,0 mA', () => {
    const r = calculatePidStep({ setpoint: 22, actual: 20, xp: 4, direction: 'heating' });
    expect(r.deviation).toBe(2);
    expect(r.outputPercent).toBeCloseTo(50, 9);
    expect(r.volts).toBeCloseTo(5, 9);
    expect(r.milliamps).toBeCloseTo(12, 9);
  });
  it('Kühlen: Ist über Soll → positiver Stellgrad', () => {
    const r = calculatePidStep({ setpoint: 24, actual: 25, xp: 4, direction: 'cooling' });
    expect(r.outputPercent).toBeCloseTo(25, 9);
  });
  it('Heizen: Ist über Soll → 0 % begrenzt', () => {
    const r = calculatePidStep({ setpoint: 20, actual: 22, xp: 4, direction: 'heating' });
    expect(r.outputPercent).toBe(0);
    expect(r.limited).toBe(true);
  });
  it('Begrenzung auf 100 %', () => {
    const r = calculatePidStep({ setpoint: 22, actual: 15, xp: 4, direction: 'heating' });
    expect(r.outputPercent).toBe(100);
    expect(r.milliamps).toBeCloseTo(20, 9);
  });
  it('Grundstellgrad wird addiert', () => {
    const r = calculatePidStep({
      setpoint: 22,
      actual: 20,
      xp: 4,
      direction: 'heating',
      baseOutputPercent: 20,
    });
    expect(r.outputPercent).toBeCloseTo(70, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() =>
      calculatePidStep({ setpoint: 22, actual: 20, xp: 0, direction: 'heating' })
    ).toThrow();
    expect(() =>
      calculatePidStep({ setpoint: NaN, actual: 20, xp: 4, direction: 'heating' })
    ).toThrow();
    expect(() =>
      calculatePidStep({
        setpoint: 22,
        actual: 20,
        xp: 4,
        direction: 'heating',
        baseOutputPercent: 120,
      })
    ).toThrow();
  });
});
