import { describe, expect, it } from 'vitest';
import { calculateAirDiffuser } from './airDiffuser';

describe('calculateAirDiffuser', () => {
  it('180 m³/h, 250 cm² → 2,00 m/s (ok)', () => {
    const r = calculateAirDiffuser(180, 250);
    expect(r.velocityMs).toBeCloseTo(2, 9);
    expect(r.status).toBe('ok');
  });
  it('Ampelgrenzen: 2,5 ok, 3 warn, 4 warn, 4,5 critical', () => {
    // 100 cm² = 0,01 m² → v = V / 36
    expect(calculateAirDiffuser(90, 100).status).toBe('ok');
    expect(calculateAirDiffuser(108, 100).status).toBe('warn');
    expect(calculateAirDiffuser(144, 100).status).toBe('warn');
    expect(calculateAirDiffuser(162, 100).status).toBe('critical');
  });
  it('halber Querschnitt → doppelte Geschwindigkeit', () => {
    expect(calculateAirDiffuser(180, 125).velocityMs).toBeCloseTo(4, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateAirDiffuser(0, 250)).toThrow();
    expect(() => calculateAirDiffuser(180, 0)).toThrow();
  });
});
