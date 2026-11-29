import { describe, expect, it } from 'vitest';
import { calculateEnergyCost } from './energyCost';

const base = { powerUnit: 'kW' as const, hoursPerDay: 5, daysPerYear: 365, priceCtPerKwh: 35 };

describe('calculateEnergyCost', () => {
  it('2 kW, 5 h, 35 ct → 10 kWh, 3,50 €/Tag, 1277,50 €/Jahr', () => {
    const r = calculateEnergyCost({ ...base, power: 2 });
    expect(r.day.kwh).toBeCloseTo(10, 9);
    expect(r.day.cost).toBeCloseTo(3.5, 9);
    expect(r.month.cost).toBeCloseTo(105, 9);
    expect(r.year.kwh).toBeCloseTo(3650, 6);
    expect(r.year.cost).toBeCloseTo(1277.5, 6);
  });
  it('Watt werden umgerechnet', () => {
    expect(calculateEnergyCost({ ...base, power: 2000, powerUnit: 'W' }).day.kwh).toBeCloseTo(
      10,
      9
    );
  });
  it('weniger Betriebstage im Jahr', () => {
    expect(calculateEnergyCost({ ...base, power: 2, daysPerYear: 200 }).year.kwh).toBeCloseTo(
      2000,
      6
    );
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateEnergyCost({ ...base, power: 0 })).toThrow();
    expect(() => calculateEnergyCost({ ...base, power: 1, hoursPerDay: 25 })).toThrow();
    expect(() => calculateEnergyCost({ ...base, power: 1, priceCtPerKwh: -1 })).toThrow();
    expect(() => calculateEnergyCost({ ...base, power: 1, daysPerYear: 0 })).toThrow();
  });
});
