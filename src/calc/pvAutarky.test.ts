import { describe, expect, it } from 'vitest';
import { calculatePvAutarky } from './pvAutarky';

const ONE_TO_ONE_KWP = 4000 / 950;

describe('calculatePvAutarky', () => {
  it('ohne Speicher bei 1:1 liegt der Autarkiegrad bei 30–35 %', () => {
    const r = calculatePvAutarky(4000, ONE_TO_ONE_KWP, 0, 35);
    expect(r.ratio).toBeCloseTo(1, 9);
    expect(r.autarkyPercent).toBeGreaterThanOrEqual(30);
    expect(r.autarkyPercent).toBeLessThanOrEqual(35);
    expect(r.autarkyPercent).toBeCloseTo(r.autarkyNoStoragePercent, 9);
  });
  it('mit Speicher steigt der Autarkiegrad deutlich (5 kWh: +15 Prozentpunkte)', () => {
    const ohne = calculatePvAutarky(4000, ONE_TO_ONE_KWP, 0, 35).autarkyPercent;
    const mit = calculatePvAutarky(4000, ONE_TO_ONE_KWP, 5, 35).autarkyPercent;
    expect(mit - ohne).toBeGreaterThan(15);
  });
  it('wächst monoton mit der Speichergröße', () => {
    const a = [0, 2, 5, 10, 20].map((s) => calculatePvAutarky(4000, 6, s, 35).autarkyPercent);
    for (let i = 1; i < a.length; i++) expect(a[i]).toBeGreaterThanOrEqual(a[i - 1]);
  });
  it('Ergebnis bleibt immer zwischen 0 und 95 %', () => {
    for (const [c, kwp, s] of [
      [2000, 50, 100],
      [10000, 1, 0],
      [500, 20, 30],
      [20000, 30, 50],
    ] as const) {
      const r = calculatePvAutarky(c, kwp, s, 35);
      expect(r.autarkyPercent).toBeGreaterThanOrEqual(0);
      expect(r.autarkyPercent).toBeLessThanOrEqual(95);
    }
  });
  it('Autarkie kann nie mehr als den PV-Ertrag decken (kleine Anlage)', () => {
    const r = calculatePvAutarky(10000, 1, 10, 35);
    expect(r.selfUseKwh).toBeLessThanOrEqual(r.yieldKwh + 1e-9);
  });
  it('Ersparnis = selbst genutzte kWh · Strompreis', () => {
    const r = calculatePvAutarky(4000, ONE_TO_ONE_KWP, 5, 40);
    expect(r.savingsEuro).toBeCloseTo((r.selfUseKwh * 40) / 100, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculatePvAutarky(0, 5, 0, 35)).toThrow();
    expect(() => calculatePvAutarky(4000, 0, 0, 35)).toThrow();
    expect(() => calculatePvAutarky(4000, 5, -1, 35)).toThrow();
  });
});
