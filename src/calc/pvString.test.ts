import { describe, expect, it } from 'vitest';
import { calculatePvString } from './pvString';

const base = {
  uocV: 40,
  tempCoeffPercentPerK: -0.3,
  minTempC: -15,
  modules: 10,
  maxInverterV: 1000,
};

describe('calculatePvString', () => {
  it('10 Module, 40 V, −0,30 %/K, −15 °C → 448,0 V, ok bei 1000 V', () => {
    const r = calculatePvString(base);
    expect(r.stringV).toBeCloseTo(448, 9);
    expect(r.moduleColdV).toBeCloseTo(44.8, 9);
    expect(r.status).toBe('ok');
    expect(r.maxModules).toBe(22);
  });
  it('Grenzen: < 95 % ok, ≥ 95 % bis 100 % warn (inkl. exakt 95 % und 100 %), darüber critical', () => {
    expect(calculatePvString({ ...base, modules: 21 }).status).toBe('ok'); // 940,8 V
    expect(calculatePvString({ ...base, modules: 22 }).status).toBe('warn'); // 985,6 V
    expect(calculatePvString({ ...base, modules: 23 }).status).toBe('critical'); // 1030,4 V
    // Exakt 95 % (950 V / 1000 V) → warn
    expect(
      calculatePvString({ uocV: 47.5, tempCoeffPercentPerK: 0, minTempC: 25, modules: 20, maxInverterV: 1000 })
        .status
    ).toBe('warn');
    // Exakt 100 % (1000 V / 1000 V) → warn (noch ≤ maxInverterV, konsistent zu maxModules)
    const exact100 = calculatePvString({
      uocV: 50,
      tempCoeffPercentPerK: 0,
      minTempC: 25,
      modules: 20,
      maxInverterV: 1000,
    });
    expect(exact100.status).toBe('warn');
    expect(exact100.maxModules).toBe(20);
  });
  it('600-V-Wechselrichter: max. 13 Module', () => {
    expect(calculatePvString({ ...base, maxInverterV: 600 }).maxModules).toBe(13);
  });
  it('bei 25 °C entspricht die Spannung der Leerlaufspannung', () => {
    expect(calculatePvString({ ...base, minTempC: 25 }).stringV).toBeCloseTo(400, 9);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculatePvString({ ...base, uocV: 0 })).toThrow();
    expect(() => calculatePvString({ ...base, tempCoeffPercentPerK: 0.3 })).toThrow();
    expect(() => calculatePvString({ ...base, modules: 0 })).toThrow();
    expect(() => calculatePvString({ ...base, modules: 1.5 })).toThrow();
    expect(() => calculatePvString({ ...base, maxInverterV: -1 })).toThrow();
    expect(() => calculatePvString({ ...base, minTempC: -80 })).toThrow();
  });
});
