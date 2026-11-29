import { describe, expect, it } from 'vitest';
import { convertVacuum } from './vacuumUnits';

describe('convertVacuum', () => {
  it('1,0 mbar → 750,1 Micron, 100 Pa, 0,75 Torr, warn', () => {
    const r = convertVacuum(1, 'mbar');
    expect(r.micron).toBeCloseTo(750.062, 3);
    expect(r.pa).toBeCloseTo(100, 6);
    expect(r.torr).toBeCloseTo(0.750062, 6);
    expect(r.status).toBe('warn');
  });
  it('100 Pa → warn (750 Micron)', () => {
    const r = convertVacuum(100, 'pa');
    expect(r.micron).toBeCloseTo(750.062, 3);
    expect(r.status).toBe('warn');
  });
  it('300 Micron → ok, 0,4 mbar, 40 Pa', () => {
    const r = convertVacuum(300, 'micron');
    expect(r.status).toBe('ok');
    expect(r.mbar).toBeCloseTo(0.4, 3);
    expect(r.pa).toBeCloseTo(40, 0);
  });
  it('Grenzen: 500 ok, 501 warn, 1000 warn, 1001 critical', () => {
    expect(convertVacuum(500, 'micron').status).toBe('ok');
    expect(convertVacuum(501, 'micron').status).toBe('warn');
    expect(convertVacuum(1000, 'micron').status).toBe('warn');
    expect(convertVacuum(1001, 'micron').status).toBe('critical');
  });
  it('1 Torr = 1000 Micron', () => {
    expect(convertVacuum(1, 'torr').micron).toBe(1000);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => convertVacuum(-1, 'mbar')).toThrow();
    expect(() => convertVacuum(NaN, 'pa')).toThrow();
  });
});
