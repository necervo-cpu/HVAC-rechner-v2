import { describe, expect, it } from 'vitest';
import { calculateJaz } from './jazCalc';

describe('calculateJaz', () => {
  it('16000 kWh Wärme, 3800 kWh WP + 200 kWh Heizstab → JAZ 4,00 (ok), Heizstab 5,0 %', () => {
    const r = calculateJaz(16000, 3800, 200);
    expect(r.jaz).toBeCloseTo(4, 9);
    expect(r.heaterSharePercent).toBeCloseTo(5, 9);
    expect(r.totalKwh).toBe(4000);
    expect(r.status).toBe('ok');
  });
  it('ohne Heizstab: 12000 / 4000 = 3,0 → warn', () => {
    const r = calculateJaz(12000, 4000, 0);
    expect(r.jaz).toBeCloseTo(3, 9);
    expect(r.heaterSharePercent).toBe(0);
    expect(r.status).toBe('warn');
  });
  it('JAZ unter 3 → critical, knapp unter 4 → warn', () => {
    expect(calculateJaz(11000, 4000, 0).status).toBe('critical');
    expect(calculateJaz(15960, 4000, 0).status).toBe('warn');
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateJaz(0, 4000, 0)).toThrow();
    expect(() => calculateJaz(16000, 0, 0)).toThrow();
    expect(() => calculateJaz(16000, 4000, -1)).toThrow();
  });
});
