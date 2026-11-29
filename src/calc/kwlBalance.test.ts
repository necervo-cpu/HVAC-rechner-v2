import { describe, expect, it } from 'vitest';
import { calculateKwlBalance } from './kwlBalance';

describe('calculateKwlBalance', () => {
  it('Zuluft 100, Abluft 100 → 0 m³/h, 0 %, ok', () => {
    const r = calculateKwlBalance([45, 30, 25], [45, 40, 15]);
    expect(r.differenceM3h).toBe(0);
    expect(r.differencePercent).toBe(0);
    expect(r.status).toBe('ok');
  });
  it('Zuluft 100, Abluft 80 → +20 m³/h, critical', () => {
    const r = calculateKwlBalance([100], [80]);
    expect(r.differenceM3h).toBe(20);
    expect(r.status).toBe('critical');
  });
  it('Grenzen: 5 % ok, 10 % warn, über 10 % critical', () => {
    expect(calculateKwlBalance([95], [100]).status).toBe('ok');
    expect(calculateKwlBalance([90], [100]).status).toBe('warn');
    expect(calculateKwlBalance([89], [100]).status).toBe('critical');
  });
  it('Unterdruck liefert negative Differenz', () => {
    expect(calculateKwlBalance([70], [100]).differenceM3h).toBe(-30);
  });
  it('negative Werte und leere Bilanz werfen Fehler', () => {
    expect(() => calculateKwlBalance([-5], [10])).toThrow();
    expect(() => calculateKwlBalance([], [])).toThrow();
    expect(() => calculateKwlBalance([0], [0])).toThrow();
  });
});
