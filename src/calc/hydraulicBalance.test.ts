import { describe, expect, it } from 'vitest';
import { calculateHydraulicBalance, presettingHint } from './hydraulicBalance';

describe('calculateHydraulicBalance', () => {
  it('1163 W, ΔT 10 K, 100 mbar → 100 l/h, kv ≈ 0,316', () => {
    const r = calculateHydraulicBalance(1163, 10, 100);
    expect(r.flowLph).toBeCloseTo(100, 9);
    expect(r.kv).toBeCloseTo(0.316, 3);
  });
  it('FBH 5 K verdoppelt den Volumenstrom', () => {
    expect(calculateHydraulicBalance(1163, 5, 100).flowLph).toBeCloseTo(200, 9);
  });
  it('Orientierung nach kv-Bereich', () => {
    expect(presettingHint(0.05)).toContain('1–2');
    expect(presettingHint(0.15)).toContain('3–4');
    expect(presettingHint(0.3)).toContain('5–6');
    expect(presettingHint(0.5)).toContain('N');
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateHydraulicBalance(0, 10, 100)).toThrow();
    expect(() => calculateHydraulicBalance(1000, 0, 100)).toThrow();
    expect(() => calculateHydraulicBalance(1000, 10, -5)).toThrow();
  });
});
