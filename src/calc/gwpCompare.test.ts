import { describe, expect, it } from 'vitest';
import { compareGwp } from './gwpCompare';

describe('compareGwp', () => {
  it('R410A 3 kg (6,26 t) vs. R32 2,5 kg (1,69 t) → Einsparung 4,58 t (−73,1 %)', () => {
    const r = compareGwp({
      oldRefrigerantId: 'R410A',
      oldChargeKg: 3,
      newRefrigerantId: 'R32',
      newChargeKg: 2.5,
    });
    expect(r.old.co2EquivalentTons).toBeCloseTo(6.264, 3);
    expect(r.next.co2EquivalentTons).toBeCloseTo(1.6875, 4);
    expect(r.savingTons).toBeCloseTo(4.58, 2);
    expect(r.changePercent).toBeCloseTo(-73.1, 1);
  });
  it('Prüfintervalle: alt 12 Monate, neu keine Pflicht', () => {
    const r = compareGwp({
      oldRefrigerantId: 'R410A',
      oldChargeKg: 3,
      newRefrigerantId: 'R32',
      newChargeKg: 2.5,
    });
    expect(r.old.intervalMonths).toBe(12);
    expect(r.next.intervalMonths).toBeNull();
  });
  it('Wechsel auf R290 ergibt nahezu −100 %', () => {
    const r = compareGwp({
      oldRefrigerantId: 'R410A',
      oldChargeKg: 3,
      newRefrigerantId: 'R290',
      newChargeKg: 1,
    });
    expect(r.changePercent).toBeLessThan(-99.9);
  });
  it('Mehrbelastung ergibt negative Einsparung', () => {
    const r = compareGwp({
      oldRefrigerantId: 'R32',
      oldChargeKg: 2,
      newRefrigerantId: 'R404A',
      newChargeKg: 2,
    });
    expect(r.savingTons).toBeLessThan(0);
    expect(r.changePercent).toBeGreaterThan(0);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() =>
      compareGwp({
        oldRefrigerantId: 'R410A',
        oldChargeKg: 0,
        newRefrigerantId: 'R32',
        newChargeKg: 2,
      })
    ).toThrow();
    expect(() =>
      compareGwp({
        oldRefrigerantId: 'RX',
        oldChargeKg: 1,
        newRefrigerantId: 'R32',
        newChargeKg: 2,
      })
    ).toThrow();
  });
});
