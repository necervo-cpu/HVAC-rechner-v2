import { describe, expect, it } from 'vitest';
import { calculateRefrigerantCharge } from './refrigerantCharge';

describe('calculateRefrigerantCharge', () => {
  it('1,2 kg, 7,5 m frei, 17,5 m, 20 g/m → 200 g, gesamt 1,40 kg', () => {
    const r = calculateRefrigerantCharge({
      factoryChargeKg: 1.2,
      freeLengthM: 7.5,
      actualLengthM: 17.5,
      addPerMeterG: 20,
    });
    expect(r.extraMeters).toBeCloseTo(10, 9);
    expect(r.addGrams).toBeCloseTo(200, 9);
    expect(r.addKg).toBeCloseTo(0.2, 9);
    expect(r.totalKg).toBeCloseTo(1.4, 9);
  });
  it('Leitung kürzer als vorgefüllt → keine Nachfüllung', () => {
    const r = calculateRefrigerantCharge({
      factoryChargeKg: 1.2,
      freeLengthM: 7.5,
      actualLengthM: 5,
      addPerMeterG: 20,
    });
    expect(r.addGrams).toBe(0);
    expect(r.totalKg).toBeCloseTo(1.2, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    const ok = { factoryChargeKg: 1, freeLengthM: 5, actualLengthM: 10, addPerMeterG: 20 };
    expect(() => calculateRefrigerantCharge({ ...ok, factoryChargeKg: 0 })).toThrow();
    expect(() => calculateRefrigerantCharge({ ...ok, actualLengthM: 0 })).toThrow();
    expect(() => calculateRefrigerantCharge({ ...ok, freeLengthM: -1 })).toThrow();
    expect(() => calculateRefrigerantCharge({ ...ok, addPerMeterG: -1 })).toThrow();
  });
});
