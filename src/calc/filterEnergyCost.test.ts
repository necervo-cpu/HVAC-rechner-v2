import { describe, expect, it } from 'vitest';
import { calculateFilterEnergy, calculateFilterEnergyWithExtra } from './filterEnergyCost';

describe('calculateFilterEnergy', () => {
  it('3600 m³/h, 150 Pa, 4000 h, η 60 % → 1000 kWh/a (250 W)', () => {
    const r = calculateFilterEnergy(3600, 150, 4000, 60, 30);
    expect(r.kwhPerYear).toBeCloseTo(1000, 6);
    expect(r.powerW).toBeCloseTo(250, 9);
    expect(r.euroPerYear).toBeCloseTo(300, 6);
  });
  it('verschmutzter Filter (+100 Pa) kostet mehr: 3600 m³/h, 150 → 250 Pa', () => {
    const r = calculateFilterEnergyWithExtra(3600, 150, 100, 4000, 60, 30);
    expect(r.clean.kwhPerYear).toBeCloseTo(1000, 6);
    expect(r.dirty.kwhPerYear).toBeCloseTo(1666.67, 2);
    expect(r.extraKwhPerYear).toBeCloseTo(666.67, 2);
    expect(r.extraEuroPerYear).toBeCloseTo(200, 6);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateFilterEnergy(0, 150, 4000, 60, 30)).toThrow();
    expect(() => calculateFilterEnergy(3600, 0, 4000, 60, 30)).toThrow();
    expect(() => calculateFilterEnergy(3600, 150, 9000, 60, 30)).toThrow();
    expect(() => calculateFilterEnergy(3600, 150, 4000, 0, 30)).toThrow();
    expect(() => calculateFilterEnergyWithExtra(3600, 150, 0, 4000, 60, 30)).toThrow();
  });
});
