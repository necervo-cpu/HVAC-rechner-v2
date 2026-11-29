import { describe, expect, it } from 'vitest';
import { calculateAcNoise } from './acNoiseNeighbor';

describe('calculateAcNoise', () => {
  it('55 dB(A), 5 m, Wand (+6 dB) → ca. 36,0 dB(A); ok im WA, critical im WR', () => {
    const wa = calculateAcNoise(55, 5, 'wall', 'wa');
    expect(wa.levelDb).toBeCloseTo(36.02, 2);
    expect(wa.status).toBe('ok');
    expect(wa.marginDb).toBeCloseTo(3.98, 2);
    const wr = calculateAcNoise(55, 5, 'wall', 'wr');
    expect(wr.status).toBe('critical');
    expect(wr.limitDb).toBe(35);
  });
  it('knapp unter dem Richtwert (< 3 dB Reserve) → warn', () => {
    expect(calculateAcNoise(55, 5, 'wall', 'wr').levelDb).toBeGreaterThan(35);
    expect(calculateAcNoise(53, 5, 'wall', 'wr').status).toBe('warn');
  });
  it('Abstandsverdopplung senkt den Pegel um 6 dB', () => {
    expect(
      calculateAcNoise(55, 5, 'free', 'wa').levelDb - calculateAcNoise(55, 10, 'free', 'wa').levelDb
    ).toBeCloseTo(6.02, 2);
  });
  it('Ecke ist 3 dB lauter als Wand und 6 dB lauter als Freifeld', () => {
    const f = calculateAcNoise(50, 4, 'free', 'mi').levelDb;
    expect(calculateAcNoise(50, 4, 'wall', 'mi').levelDb - f).toBeCloseTo(3, 9);
    expect(calculateAcNoise(50, 4, 'corner', 'mi').levelDb - f).toBeCloseTo(6, 9);
  });
  it('Mindestabstand erreicht genau den Grenzwert', () => {
    const r = calculateAcNoise(55, 5, 'wall', 'wr');
    expect(calculateAcNoise(55, r.minDistanceM, 'wall', 'wr').levelDb).toBeCloseTo(35, 6);
    expect(r.minDistanceM).toBeGreaterThan(5);
  });
  it('markiert Nahfeld < 1 m', () => {
    expect(calculateAcNoise(55, 0.5, 'corner', 'wa').nearField).toBe(true);
    expect(calculateAcNoise(55, 1, 'corner', 'wa').nearField).toBe(false);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateAcNoise(0, 5, 'wall', 'wa')).toThrow();
    expect(() => calculateAcNoise(55, 0, 'wall', 'wa')).toThrow();
    expect(() => calculateAcNoise(500, 5, 'wall', 'wa')).toThrow();
  });
});
