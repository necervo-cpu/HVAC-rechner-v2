import { describe, expect, it } from 'vitest';
import { calculateCompressionRatio } from './compressionRatio';

describe('calculateCompressionRatio', () => {
  it('p0 = 4 bar ü, pc = 24 bar ü → Π ≈ 4,99 (ok)', () => {
    const r = calculateCompressionRatio(4, 24);
    expect(r.suctionAbsBar).toBeCloseTo(5.013, 9);
    expect(r.dischargeAbsBar).toBeCloseTo(25.013, 9);
    expect(r.ratio).toBeCloseTo(4.99, 2);
    expect(r.status).toBe('ok');
  });
  it('Ampelgrenzen: Π 6 ok, 7 warn, 9 warn, 10 critical', () => {
    // p0 = 0 bar ü → 1,013 bar abs.
    const p = (pi: number) => pi * 1.013 - 1.013;
    expect(calculateCompressionRatio(0, p(6)).status).toBe('ok');
    expect(calculateCompressionRatio(0, p(7)).status).toBe('warn');
    expect(calculateCompressionRatio(0, p(9)).status).toBe('warn');
    expect(calculateCompressionRatio(0, p(10)).status).toBe('critical');
  });
  it('Unterdruck auf der Saugseite ist erlaubt: −0,5 bar ü, 10 bar ü → Π ≈ 20,5 (critical)', () => {
    const r = calculateCompressionRatio(-0.5, 10);
    expect(r.ratio).toBeCloseTo(21.6, 0);
    expect(r.status).toBe('critical');
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateCompressionRatio(4, 4)).toThrow();
    expect(() => calculateCompressionRatio(4, 2)).toThrow();
    expect(() => calculateCompressionRatio(-1.5, 10)).toThrow();
  });
});
