import { describe, expect, it } from 'vitest';
import { calculateBivalence, heatLoadAt, heatPumpPowerAt } from './bivalencePoint';

const base = {
  heatLoadKw: 10,
  designTempC: -12,
  heatingLimitC: 15,
  powerPlus2Kw: 8,
  powerMinus7Kw: 6,
};

describe('calculateBivalence', () => {
  it('Schnittpunkt liegt exakt auf beiden Geraden', () => {
    const r = calculateBivalence(base);
    const t = r.bivalenceC!;
    const load = (10 / 27) * (15 - t);
    const wp = 6 + ((8 - 6) / 9) * (t + 7);
    expect(load).toBeCloseTo(wp, 9);
    expect(t).toBeCloseTo(-3.375, 3);
  });
  it('Zusatzleistung bei NAT: WP 6 − (2/9)·5 = 4,89 kW → 5,11 kW Heizstab', () => {
    const r = calculateBivalence(base);
    expect(r.powerAtDesignKw).toBeCloseTo(4.889, 3);
    expect(r.auxiliaryKw).toBeCloseTo(5.111, 3);
    expect(r.coverageAtDesignPercent).toBeCloseTo(48.9, 1);
  });
  it('P−7 deutlich über Last bei −7 °C → Bivalenzpunkt unter −7 °C', () => {
    // Last bei −7 °C: 10 · 22/27 = 8,15 kW; WP 9 kW
    const r = calculateBivalence({ ...base, powerPlus2Kw: 10, powerMinus7Kw: 9 });
    expect(r.bivalenceC!).toBeLessThan(-7);
  });
  it('WP deckt die Heizlast bis NAT → kein Bivalenzpunkt, keine Zusatzleistung', () => {
    const r = calculateBivalence({ ...base, powerPlus2Kw: 14, powerMinus7Kw: 12 });
    expect(r.bivalenceC).toBeNull();
    expect(r.auxiliaryKw).toBe(0);
    expect(r.coverageAtDesignPercent).toBe(100);
  });
  it('Kurvenfunktionen liefern am Bivalenzpunkt gleiche Werte', () => {
    const t = calculateBivalence(base).bivalenceC!;
    expect(heatLoadAt(base, t)).toBeCloseTo(heatPumpPowerAt(base, t), 9);
    expect(heatLoadAt(base, 15)).toBe(0);
    expect(heatLoadAt(base, -12)).toBeCloseTo(10, 9);
    expect(heatPumpPowerAt(base, -7)).toBe(6);
    expect(heatPumpPowerAt(base, 2)).toBe(8);
  });
  it('Bivalenzpunkt überschreitet auch bei negativer Heizgrenze nie heatingLimitC', () => {
    const r = calculateBivalence({
      heatLoadKw: 10,
      designTempC: -20,
      heatingLimitC: -10,
      powerPlus2Kw: 10,
      powerMinus7Kw: 1,
    });
    expect(r.bivalenceC).toBeLessThanOrEqual(-10);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateBivalence({ ...base, heatLoadKw: 0 })).toThrow();
    expect(() => calculateBivalence({ ...base, heatingLimitC: -12 })).toThrow();
    expect(() => calculateBivalence({ ...base, powerMinus7Kw: 9 })).toThrow();
    expect(() => calculateBivalence({ ...base, powerPlus2Kw: NaN })).toThrow();
    expect(() => calculateBivalence({ ...base, powerMinus7Kw: 0 })).toThrow();
  });
});
