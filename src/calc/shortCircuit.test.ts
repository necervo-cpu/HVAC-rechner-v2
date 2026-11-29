import { describe, expect, it } from 'vitest';
import { calculateShortCircuit } from './shortCircuit';

const b16 = {
  voltageV: 230,
  characteristic: 'B' as const,
  ratedCurrentA: 16,
  useSafetyFactor: true,
};

describe('calculateShortCircuit', () => {
  it('B16, 230 V, mit 2/3 → Zs,max ≈ 1,92 Ω, Ia 80 A', () => {
    const r = calculateShortCircuit({ ...b16, loopImpedanceOhm: 1.2 });
    expect(r.tripCurrentA).toBe(80);
    expect(r.maxImpedanceOhm).toBeCloseTo(1.9167, 3);
  });
  it('Zs 1,2 Ω → Ik ≈ 191,7 A, ok', () => {
    const r = calculateShortCircuit({ ...b16, loopImpedanceOhm: 1.2 });
    expect(r.shortCircuitCurrentA).toBeCloseTo(191.67, 2);
    expect(r.status).toBe('ok');
  });
  it('Zs 2,0 Ω → critical', () => {
    expect(calculateShortCircuit({ ...b16, loopImpedanceOhm: 2 }).status).toBe('critical');
  });
  it('ohne Faktor: Zs,max = 2,875 Ω; C16 → 1,4375 Ω', () => {
    expect(
      calculateShortCircuit({ ...b16, useSafetyFactor: false, loopImpedanceOhm: 2 }).maxImpedanceOhm
    ).toBeCloseTo(2.875, 3);
    expect(
      calculateShortCircuit({
        ...b16,
        characteristic: 'C',
        useSafetyFactor: false,
        loopImpedanceOhm: 1,
      }).maxImpedanceOhm
    ).toBeCloseTo(1.4375, 4);
  });
  it('D-Charakteristik: Ia = 20 × In', () => {
    expect(
      calculateShortCircuit({ ...b16, characteristic: 'D', loopImpedanceOhm: 1 }).tripCurrentA
    ).toBe(320);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateShortCircuit({ ...b16, loopImpedanceOhm: 0 })).toThrow();
    expect(() => calculateShortCircuit({ ...b16, loopImpedanceOhm: 1, voltageV: 0 })).toThrow();
    expect(() =>
      calculateShortCircuit({ ...b16, loopImpedanceOhm: 1, ratedCurrentA: -1 })
    ).toThrow();
  });
});
