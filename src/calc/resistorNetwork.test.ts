import { describe, expect, it } from 'vitest';
import { calculateResistorNetwork } from './resistorNetwork';

describe('calculateResistorNetwork', () => {
  it('1000 Ω ∥ 1000 Ω → 500 Ω', () => {
    expect(calculateResistorNetwork('parallel', [1000, 1000, null, null])).toBeCloseTo(500, 9);
  });
  it('120 Ω + 120 Ω → 240 Ω', () => {
    expect(calculateResistorNetwork('series', [120, 120])).toBe(240);
  });
  it('drei und vier Widerstände', () => {
    expect(calculateResistorNetwork('parallel', [300, 300, 300])).toBeCloseTo(100, 9);
    expect(calculateResistorNetwork('series', [1, 2, 3, 4])).toBe(10);
  });
  it('leere Felder werden ignoriert, auch zwischen den Werten', () => {
    expect(calculateResistorNetwork('series', [10, null, 20, null])).toBe(30);
  });
  it('weniger als zwei oder ungültige Werte werfen Fehler', () => {
    expect(() => calculateResistorNetwork('series', [10, null])).toThrow();
    expect(() => calculateResistorNetwork('parallel', [10, 0])).toThrow();
    expect(() => calculateResistorNetwork('parallel', [10, -5])).toThrow();
    expect(() => calculateResistorNetwork('series', [1, 2, 3, 4, 5])).toThrow();
  });
});
