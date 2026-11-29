import { describe, expect, it } from 'vitest';
import { calculateColdRoomLoad } from './coldRoomLoad';

describe('calculateColdRoomLoad', () => {
  it('20 m³, Normalkühlung, Mittel (1,2×) → 1,92 kW', () => {
    const r = calculateColdRoomLoad(20, 'normal', 'medium');
    expect(r.baseKw).toBeCloseTo(1.6, 9);
    expect(r.coolingKw).toBeCloseTo(1.92, 9);
  });
  it('Tiefkühlung braucht mehr: 20 m³, Gering → 2,6 kW; Hoch → 3,64 kW', () => {
    expect(calculateColdRoomLoad(20, 'freezer', 'low').coolingKw).toBeCloseTo(2.6, 9);
    expect(calculateColdRoomLoad(20, 'freezer', 'high').coolingKw).toBeCloseTo(3.64, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateColdRoomLoad(0, 'normal', 'low')).toThrow();
    expect(() => calculateColdRoomLoad(20, 'x' as never, 'low')).toThrow();
  });
});
