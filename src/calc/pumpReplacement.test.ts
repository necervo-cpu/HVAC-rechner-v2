import { describe, expect, it } from 'vitest';
import { calculatePumpReplacement, profileAverageW } from './pumpReplacement';

const base = { hoursPerYear: 5000, priceCtPerKwh: 35, investEur: 350 };

describe('calculatePumpReplacement', () => {
  it('70 W gegen 10 W Ø bei 5000 h/a → 300 kWh/a, 105 €/a, 3,3 Jahre', () => {
    const r = calculatePumpReplacement({ ...base, oldW: 70, newW: 10, mode: 'average' });
    expect(r.savingKwh).toBeCloseTo(300, 6);
    expect(r.savingEur).toBeCloseTo(105, 6);
    expect(r.paybackYears).toBeCloseTo(3.33, 2);
    expect(r.co2KgPerYear).toBeCloseTo(114, 6);
  });
  it('Lastprofil gewichtet die Leistung unter P max', () => {
    expect(profileAverageW(22)).toBeCloseTo(22 * 0.328, 6);
    const r = calculatePumpReplacement({ ...base, oldW: 65, newW: 22, mode: 'profile' });
    expect(r.newAverageW).toBeLessThan(22);
    expect(r.savingKwh).toBeGreaterThan(0);
  });
  it('ohne Ersparnis gibt es keine Amortisationszeit', () => {
    const r = calculatePumpReplacement({ ...base, oldW: 10, newW: 20, mode: 'average' });
    expect(r.paybackYears).toBeNull();
  });
  it('weist ungültige Eingaben ab', () => {
    expect(() =>
      calculatePumpReplacement({ ...base, oldW: 0, newW: 10, mode: 'average' })
    ).toThrow();
    expect(() =>
      calculatePumpReplacement({ ...base, oldW: 70, newW: 10, mode: 'average', hoursPerYear: 9000 })
    ).toThrow();
  });
});
