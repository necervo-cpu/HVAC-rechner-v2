import { describe, expect, it } from 'vitest';
import { calculateBooster } from './boosterPump';

describe('calculateBooster', () => {
  it('20 m, 1,5 bar Fließdruck, 0,5 bar Verlust, 2,0 bar Zulauf → 1,96 bar / 20,0 m', () => {
    const r = calculateBooster({ heightM: 20, flowPressureBar: 1.5, lossBar: 0.5, inletBar: 2 });
    expect(r.required).toBe(true);
    expect(r.deltaPBar).toBeCloseTo(1.961, 3);
    expect(r.headM).toBeCloseTo(20, 6);
  });
  it('Restdruck mit Anlage entspricht dem Mindest-Fließdruck', () => {
    const r = calculateBooster({ heightM: 20, flowPressureBar: 1.5, lossBar: 0.8, inletBar: 2 });
    expect(r.restWithBar).toBeCloseTo(1.5, 9);
    expect(r.restWithoutBar).toBeLessThan(1.5);
  });
  it('ohne Bedarf: Druckerhöhung 0', () => {
    const r = calculateBooster({ heightM: 5, flowPressureBar: 1, lossBar: 0.2, inletBar: 5 });
    expect(r.required).toBe(false);
    expect(r.deltaPBar).toBe(0);
    expect(r.headM).toBe(0);
  });
  it('weist negative Werte ab', () => {
    expect(() =>
      calculateBooster({ heightM: -1, flowPressureBar: 1, lossBar: 0, inletBar: 2 })
    ).toThrow();
  });
});
