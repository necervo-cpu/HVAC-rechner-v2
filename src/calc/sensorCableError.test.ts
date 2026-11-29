import { describe, expect, it } from 'vitest';
import { calculateSensorCableError } from './sensorCableError';

describe('calculateSensorCableError', () => {
  it('PT100, 28 m, 0,5 mm² → 2,0 Ω → +5,19 K critical', () => {
    const r = calculateSensorCableError(28, 0.5, 'PT100');
    expect(r.loopResistanceOhm).toBeCloseTo(2, 9);
    expect(r.errorK).toBeCloseTo(5.19, 2);
    expect(r.status).toBe('critical');
  });
  it('PT1000 gleicher Fall → +0,52 K warn', () => {
    const r = calculateSensorCableError(28, 0.5, 'PT1000');
    expect(r.errorK).toBeCloseTo(0.52, 2);
    expect(r.status).toBe('warn');
  });
  it('Ni1000 DIN und LG-Ni1000 unterscheiden sich in der Steigung (6,18 vs. 5,00 Ω/K)', () => {
    const din = calculateSensorCableError(5, 1.5, 'Ni1000');
    const lg = calculateSensorCableError(5, 1.5, 'LG_Ni1000');
    expect(din.errorK).toBeCloseTo(0.0193, 3);
    expect(din.status).toBe('ok');
    expect(lg.errorK).toBeCloseTo(lg.loopResistanceOhm / 5.0, 9);
    expect(lg.errorK).toBeGreaterThan(din.errorK);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateSensorCableError(0, 1, 'PT100')).toThrow();
    expect(() => calculateSensorCableError(10, 0, 'PT100')).toThrow();
    expect(() => calculateSensorCableError(10, 1, 'XX' as never)).toThrow();
  });
});
