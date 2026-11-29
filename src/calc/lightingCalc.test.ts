import { describe, expect, it } from 'vitest';
import { calculateLighting } from './lightingCalc';

describe('calculateLighting', () => {
  it('20 m², 300 lx, 3000 lm, Faktor 0,65 → 4 Leuchten (Lampenlichtstrom 9231 lm)', () => {
    const r = calculateLighting(20, 300, 3000, 0.65);
    expect(r.count).toBe(4);
    expect(r.exactCount).toBeCloseTo(3.077, 3);
    expect(r.requiredLumen).toBeCloseTo(6000 / 0.65, 6);
    expect(r.achievedLux).toBeCloseTo(390, 6);
  });
  it('auch bei sehr kleiner Fläche wird mindestens 1 Leuchte ausgegeben', () => {
    expect(calculateLighting(0.01, 1, 10000, 1).count).toBe(1);
  });
  it('exakt passende Zahl wird nicht aufgerundet: 10 m², 500 lx, 2500 lm, Faktor 1 → 2', () => {
    expect(calculateLighting(10, 500, 2500, 1).count).toBe(2);
  });
  it('Werkstatt 500 lx braucht mehr Leuchten als Flur 150 lx', () => {
    expect(calculateLighting(20, 500, 3000, 0.65).count).toBeGreaterThan(
      calculateLighting(20, 150, 3000, 0.65).count
    );
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateLighting(0, 300, 3000, 0.65)).toThrow();
    expect(() => calculateLighting(20, 300, 3000, 1.2)).toThrow();
    expect(() => calculateLighting(20, 300, 0, 0.65)).toThrow();
  });
});
