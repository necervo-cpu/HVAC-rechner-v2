import { describe, expect, it } from 'vitest';
import { calculateActuatorPosition } from './actuatorPosition';

describe('calculateActuatorPosition', () => {
  it('120 s, Start 20 %, 30 s AUF → 45 % (+25 %)', () => {
    const r = calculateActuatorPosition(120, 20, 30, 'open');
    expect(r.positionPercent).toBeCloseTo(45, 9);
    expect(r.deltaPercent).toBeCloseTo(25, 9);
    expect(r.limited).toBe(false);
  });
  it('ZU fährt zurück: 60 s, Start 50 %, 15 s ZU → 25 % (−25 %)', () => {
    const r = calculateActuatorPosition(60, 50, 15, 'close');
    expect(r.positionPercent).toBeCloseTo(25, 9);
    expect(r.deltaPercent).toBeCloseTo(-25, 9);
  });
  it('Begrenzung bei 100 %: Start 90 %, 30 s von 60 s AUF → 100 %, Weg nur +10 %', () => {
    const r = calculateActuatorPosition(60, 90, 30, 'open');
    expect(r.positionPercent).toBe(100);
    expect(r.deltaPercent).toBeCloseTo(10, 9);
    expect(r.requestedDeltaPercent).toBeCloseTo(50, 9);
    expect(r.limited).toBe(true);
  });
  it('Begrenzung bei 0 %', () => {
    const r = calculateActuatorPosition(150, 10, 150, 'close');
    expect(r.positionPercent).toBe(0);
    expect(r.limited).toBe(true);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateActuatorPosition(0, 20, 30, 'open')).toThrow();
    expect(() => calculateActuatorPosition(120, 120, 30, 'open')).toThrow();
    expect(() => calculateActuatorPosition(120, 20, -1, 'open')).toThrow();
  });
});
