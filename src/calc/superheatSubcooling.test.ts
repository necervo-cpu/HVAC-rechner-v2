import { describe, expect, it } from 'vitest';
import { calculateSubcooling, calculateSuperheat } from './superheatSubcooling';

describe('calculateSuperheat', () => {
  it('10 °C Saugleitung, t0 3 °C → 7,0 K ok', () => {
    const r = calculateSuperheat(10, 3);
    expect(r.deltaK).toBeCloseTo(7, 9);
    expect(r.status).toBe('ok');
  });
  it('5 °C, t0 3 °C → 2,0 K critical (Flüssigkeitsschlag)', () => {
    const r = calculateSuperheat(5, 3);
    expect(r.deltaK).toBeCloseTo(2, 9);
    expect(r.status).toBe('critical');
    expect(r.deviation).toBe('low');
    expect(r.diagnosis).toContain('Flüssigkeitsschlag');
  });
  it('Randwerte: 5 K und 8 K ok, 3 K und 12 K warn, 12,1 K critical', () => {
    expect(calculateSuperheat(8, 3).status).toBe('ok');
    expect(calculateSuperheat(11, 3).status).toBe('ok');
    expect(calculateSuperheat(6, 3).status).toBe('warn');
    expect(calculateSuperheat(15, 3).status).toBe('warn');
    expect(calculateSuperheat(15.1, 3).status).toBe('critical');
  });
  it('angepasster Optimalbereich', () => {
    expect(calculateSuperheat(14, 3, { okMin: 6, okMax: 12 }).status).toBe('ok');
  });
  it('ungültige Werte werfen Fehler', () => {
    expect(() => calculateSuperheat(NaN, 3)).toThrow();
    expect(() => calculateSuperheat(10, 3, { okMin: 8, okMax: 5 })).toThrow();
  });
});

describe('calculateSubcooling', () => {
  it('tc 42 °C, Tfl 36 °C → 6,0 K ok', () => {
    const r = calculateSubcooling(42, 36);
    expect(r.deltaK).toBeCloseTo(6, 9);
    expect(r.status).toBe('ok');
  });
  it('1 K → critical (Flashgas), 3 K → warn, 13 K → critical (Überfüllung)', () => {
    expect(calculateSubcooling(42, 41).status).toBe('critical');
    expect(calculateSubcooling(42, 39).status).toBe('warn');
    const high = calculateSubcooling(42, 29);
    expect(high.status).toBe('critical');
    expect(high.diagnosis).toContain('Überfüllung');
  });
});
