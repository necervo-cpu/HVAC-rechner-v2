import { describe, expect, it } from 'vitest';
import { calculateWpBuffer } from './wpBufferSizing';

describe('calculateWpBuffer', () => {
  it('6 kW, 2 h, 10 K → 1032 l (über 1000 l → 2 Speicher)', () => {
    const r = calculateWpBuffer(6, 2, 10);
    expect(r.volumeL).toBe(1032);
    expect(r.recommendedL).toBeNull();
    expect(r.parallelCount).toBe(2);
    expect(r.energyKwh).toBe(12);
  });
  it('4 kW, 1 h, 10 K → 344 l → 500 l', () => {
    const r = calculateWpBuffer(4, 1, 10);
    expect(r.volumeL).toBe(344);
    expect(r.recommendedL).toBe(500);
  });
  it('1 kW, 1 h, 10 K → 86 l → 100 l', () => {
    expect(calculateWpBuffer(1, 1, 10).recommendedL).toBe(100);
  });
  it('Mindestvolumen wird aufgerundet (Math.ceil), exakte Ganzzahlen bleiben unverändert', () => {
    expect(calculateWpBuffer(1.163, 1, 10).volumeL).toBe(100);
    // 1.2 * 1000 / (1.163 * 10) = 103.18 l -> aufgerundet auf 104 l (nicht 103 l)
    expect(calculateWpBuffer(1.2, 1, 10).volumeL).toBe(104);
  });
  it('größere Spreizung braucht weniger Volumen', () => {
    expect(calculateWpBuffer(6, 2, 20).volumeL).toBeLessThan(calculateWpBuffer(6, 2, 10).volumeL);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateWpBuffer(0, 2, 10)).toThrow();
    expect(() => calculateWpBuffer(6, 0, 10)).toThrow();
    expect(() => calculateWpBuffer(6, 2, 0)).toThrow();
  });
});
