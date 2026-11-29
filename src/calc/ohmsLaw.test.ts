import { describe, expect, it } from 'vitest';
import { calculateOhmsLaw } from './ohmsLaw';

describe('calculateOhmsLaw', () => {
  it('U = 230 V, R = 23 Ω → I = 10 A, P = 2300 W', () => {
    const r = calculateOhmsLaw('UR', 230, 23);
    expect(r.I).toBeCloseTo(10, 9);
    expect(r.P).toBeCloseTo(2300, 6);
  });
  it('alle Paarungen liefern dieselben Werte (U 230, I 10, R 23, P 2300)', () => {
    const ref = { U: 230, I: 10, R: 23, P: 2300 };
    const cases: [Parameters<typeof calculateOhmsLaw>[0], number, number][] = [
      ['UI', 230, 10],
      ['UR', 230, 23],
      ['UP', 230, 2300],
      ['IR', 10, 23],
      ['IP', 10, 2300],
      ['RP', 23, 2300],
    ];
    for (const [pair, a, b] of cases) {
      const r = calculateOhmsLaw(pair, a, b);
      expect(r.U).toBeCloseTo(ref.U, 6);
      expect(r.I).toBeCloseTo(ref.I, 6);
      expect(r.R).toBeCloseTo(ref.R, 6);
      expect(r.P).toBeCloseTo(ref.P, 6);
    }
  });
  it('Werte ≤ 0 oder ungültig werfen Fehler', () => {
    expect(() => calculateOhmsLaw('UI', 0, 5)).toThrow();
    expect(() => calculateOhmsLaw('UI', 5, -1)).toThrow();
    expect(() => calculateOhmsLaw('UI', NaN, 1)).toThrow();
  });
});
