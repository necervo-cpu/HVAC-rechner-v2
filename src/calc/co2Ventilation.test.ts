import { describe, expect, it } from 'vitest';
import { calculateCo2 } from './co2Ventilation';

describe('calculateCo2', () => {
  it('2 Personen, 20 l/h, 100 m³/h, 420 ppm außen → 820 ppm (ok)', () => {
    const r = calculateCo2(2, 'sitting', 100, 420);
    expect(r.ppm).toBeCloseTo(820, 9);
    expect(r.status).toBe('ok');
  });
  it('Frischluft für 1000 ppm: 2 Personen → 68,97 m³/h, 34,5 m³/h je Person', () => {
    const r = calculateCo2(2, 'sitting', 100, 420);
    expect(r.flowFor1000).toBeCloseTo(68.97, 2);
    expect(r.flowPerPersonFor1000).toBeCloseTo(34.48, 2);
  });
  it('Bei diesem Volumenstrom liegt der Raum genau bei 1000 ppm', () => {
    const r = calculateCo2(2, 'sitting', 100, 420);
    expect(calculateCo2(2, 'sitting', r.flowFor1000, 420).ppm).toBeCloseTo(1000, 6);
  });
  it('Ampelgrenzen: 999 ok, 1000 warn, 1400 warn, 1401 critical', () => {
    // 1 Person, 20 l/h: ppm = 420 + 20000/V
    const v = (ppm: number) => 20000 / (ppm - 420);
    expect(calculateCo2(1, 'sitting', v(999), 420).status).toBe('ok');
    expect(calculateCo2(1, 'sitting', v(1000), 420).status).toBe('warn');
    expect(calculateCo2(1, 'sitting', v(1400), 420).status).toBe('warn');
    expect(calculateCo2(1, 'sitting', v(1401), 420).status).toBe('critical');
  });
  it('leichte Aktivität gibt mehr CO₂ ab', () => {
    expect(calculateCo2(2, 'light', 100, 420).ppm).toBeCloseTo(1020, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateCo2(0, 'sitting', 100, 420)).toThrow();
    expect(() => calculateCo2(2, 'sitting', 0, 420)).toThrow();
    expect(() => calculateCo2(2, 'sitting', 100, 1000)).toThrow();
  });
});
