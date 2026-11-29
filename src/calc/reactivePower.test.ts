import { describe, expect, it } from 'vitest';
import { calculateReactivePower } from './reactivePower';

describe('calculateReactivePower', () => {
  it('10 kW, cos φ 0,75 → 0,95 → Qc ≈ 5,53 kvar', () => {
    const r = calculateReactivePower({
      powerKw: 10,
      cosPhi1: 0.75,
      cosPhi2: 0.95,
      voltageV: 400,
      grid: '3ph',
    });
    expect(r.qcKvar).toBeCloseTo(5.53, 2);
    expect(r.needed).toBe(true);
  });
  it('3~ 400 V im Dreieck: C ≈ 36,7 µF je Strang', () => {
    const r = calculateReactivePower({
      powerKw: 10,
      cosPhi1: 0.75,
      cosPhi2: 0.95,
      voltageV: 400,
      grid: '3ph',
    });
    expect(r.capacityUf).toBeCloseTo(36.7, 1);
  });
  it('1~ 230 V: C = Qc / (ω · U²)', () => {
    const r = calculateReactivePower({
      powerKw: 2,
      cosPhi1: 0.7,
      cosPhi2: 0.95,
      voltageV: 230,
      grid: '1ph',
    });
    const qc = 2 * (Math.tan(Math.acos(0.7)) - Math.tan(Math.acos(0.95)));
    expect(r.capacityUf).toBeCloseTo(((qc * 1000) / (2 * Math.PI * 50 * 230 * 230)) * 1e6, 6);
  });
  it('Ist-cos φ schon über dem Ziel → keine Kompensation', () => {
    const r = calculateReactivePower({
      powerKw: 10,
      cosPhi1: 0.98,
      cosPhi2: 0.95,
      voltageV: 400,
      grid: '3ph',
    });
    expect(r.needed).toBe(false);
    expect(r.qcKvar).toBe(0);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    const ok = { powerKw: 10, cosPhi1: 0.75, cosPhi2: 0.95, voltageV: 400, grid: '3ph' as const };
    expect(() => calculateReactivePower({ ...ok, powerKw: 0 })).toThrow();
    expect(() => calculateReactivePower({ ...ok, cosPhi1: 1.2 })).toThrow();
    expect(() => calculateReactivePower({ ...ok, cosPhi2: 0 })).toThrow();
    expect(() => calculateReactivePower({ ...ok, voltageV: -1 })).toThrow();
  });
});
