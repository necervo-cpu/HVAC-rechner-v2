import { describe, expect, it } from 'vitest';
import { calculateRefrigerantFlow } from './refrigerantFlow';

describe('calculateRefrigerantFlow', () => {
  it('10 kW, 250 kJ/kg → 40,0 g/s, 144,0 kg/h', () => {
    const r = calculateRefrigerantFlow(10, 250);
    expect(r.gramsPerSecond).toBeCloseTo(40, 9);
    expect(r.kgPerHour).toBeCloseTo(144, 9);
  });
  it('3,5 kW, 165 kJ/kg (R410A) → 21,2 g/s', () => {
    expect(calculateRefrigerantFlow(3.5, 165).gramsPerSecond).toBeCloseTo(21.21, 2);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateRefrigerantFlow(0, 250)).toThrow();
    expect(() => calculateRefrigerantFlow(10, 0)).toThrow();
    expect(() => calculateRefrigerantFlow(10, -5)).toThrow();
  });
});
