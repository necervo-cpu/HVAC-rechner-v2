import { describe, expect, it } from 'vitest';
import { calculateKv } from './kvValue';

describe('calculateKv', () => {
  it('1,0 m³/h bei 0,1 bar → kv ≈ 3,16', () => {
    expect(calculateKv({ mode: 'kv', flowM3h: 1, dpBar: 0.1 }).kv).toBeCloseTo(3.162, 3);
  });
  it('kv 3,162, 1,0 m³/h → Δp = 0,1 bar', () => {
    expect(calculateKv({ mode: 'dp', flowM3h: 1, kv: Math.sqrt(10) }).dpBar).toBeCloseTo(0.1, 9);
  });
  it('kv 4,0, Δp 0,25 bar → 2,0 m³/h', () => {
    expect(calculateKv({ mode: 'flow', kv: 4, dpBar: 0.25 }).flowM3h).toBeCloseTo(2, 9);
  });
  it('Werte ≤ 0 oder fehlend werfen Fehler', () => {
    expect(() => calculateKv({ mode: 'kv', flowM3h: 1, dpBar: 0 })).toThrow();
    expect(() => calculateKv({ mode: 'dp', flowM3h: -1, kv: 2 })).toThrow();
    expect(() => calculateKv({ mode: 'flow', dpBar: 1 })).toThrow();
  });
});
