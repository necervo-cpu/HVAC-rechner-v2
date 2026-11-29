import { describe, expect, it } from 'vitest';
import { calculateDuctSurface } from './ductSurface';

describe('calculateDuctSurface', () => {
  it('Rechteck 400×200, 10 m, 10 % → netto 12,0 m², brutto 13,2 m²', () => {
    const r = calculateDuctSurface('rect', 10, 10, { widthMm: 400, heightMm: 200 });
    expect(r.netM2).toBeCloseTo(12, 9);
    expect(r.grossM2).toBeCloseTo(13.2, 9);
    expect(r.perMeterM2).toBeCloseTo(1.2, 9);
  });
  it('Rundrohr DN 200, 10 m → 6,28 m², brutto 6,91 m²', () => {
    const r = calculateDuctSurface('round', 10, 10, { diameterMm: 200 });
    expect(r.netM2).toBeCloseTo(6.283, 3);
    expect(r.grossM2).toBeCloseTo(6.912, 3);
  });
  it('ohne Verschnitt ist brutto = netto', () => {
    const r = calculateDuctSurface('round', 5, 0, { diameterMm: 100 });
    expect(r.grossM2).toBeCloseTo(r.netM2, 12);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateDuctSurface('round', 0, 10, { diameterMm: 100 })).toThrow();
    expect(() => calculateDuctSurface('round', 5, -1, { diameterMm: 100 })).toThrow();
    expect(() => calculateDuctSurface('round', 5, 10, {})).toThrow();
    expect(() => calculateDuctSurface('rect', 5, 10, { widthMm: 400 })).toThrow();
    expect(() => calculateDuctSurface('x' as never, 5, 10, {})).toThrow();
  });
});
