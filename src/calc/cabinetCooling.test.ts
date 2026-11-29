import { describe, expect, it } from 'vitest';
import { calculateCabinetCooling, effectiveSurfaceM2, requiredFanFlow } from './cabinetCooling';

const base = {
  heightMm: 1800,
  widthMm: 800,
  depthMm: 400,
  lossW: 300,
  maxInnerC: 35,
  ambientC: 25,
  installation: 'freestanding' as const,
};

describe('cabinetCooling', () => {
  it('Pv 300 W, Peigen 100 W, ΔT 10 K → 62,0 m³/h', () => {
    expect(requiredFanFlow(300, 100, 10)).toBeCloseTo(62, 9);
  });
  it('Eigenabfuhr reicht → Volumenstrom 0', () => {
    expect(requiredFanFlow(80, 100, 10)).toBe(0);
  });
  it('freistehend 1800×800×400: A ≈ 4,34 m², Peigen ≈ 238,5 W bei 10 K', () => {
    expect(effectiveSurfaceM2(1800, 800, 400, 'freestanding')).toBeCloseTo(4.336, 3);
    const r = calculateCabinetCooling({ ...base, lossW: 400 });
    expect(r.ownDissipationW).toBeCloseTo(238.5, 1);
    expect(r.fanNeeded).toBe(true);
    expect(r.fanFlowM3h).toBeCloseTo((3.1 * (400 - 238.48)) / 10, 1);
  });
  it('Wandmontage und Anreihung haben kleinere wirksame Fläche', () => {
    const free = effectiveSurfaceM2(1800, 800, 400, 'freestanding');
    expect(effectiveSurfaceM2(1800, 800, 400, 'wall')).toBeLessThan(free);
    expect(effectiveSurfaceM2(1800, 800, 400, 'row')).toBeLessThan(free);
  });
  it('kleine Verlustleistung braucht keinen Lüfter', () => {
    const r = calculateCabinetCooling({ ...base, lossW: 100 });
    expect(r.fanNeeded).toBe(false);
    expect(r.fanFlowM3h).toBe(0);
    expect(r.excessW).toBe(0);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateCabinetCooling({ ...base, heightMm: 0 })).toThrow();
    expect(() => calculateCabinetCooling({ ...base, lossW: 0 })).toThrow();
    expect(() => calculateCabinetCooling({ ...base, maxInnerC: 25 })).toThrow(/Kühlgerät/);
    expect(() => calculateCabinetCooling({ ...base, installation: 'x' as never })).toThrow();
  });
});
