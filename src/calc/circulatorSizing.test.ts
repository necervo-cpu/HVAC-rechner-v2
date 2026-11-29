import { describe, expect, it } from 'vitest';
import { calculateCirculator, systemCurve } from './circulatorSizing';

describe('calculateCirculator', () => {
  it('11,63 kW bei 10 K ergibt 1,00 m³/h (1000 l/h)', () => {
    const r = calculateCirculator({
      powerKw: 11.63,
      deltaTK: 10,
      system: 'radiator',
      headMode: 'direct',
      headM: 2,
    });
    expect(r.flowM3h).toBeCloseTo(1.0, 2);
    expect(r.flowLh).toBeCloseTo(1000, 0);
    expect(r.headM).toBe(2);
  });

  it('Förderhöhe aus Länge, R-Wert und Zuschlag', () => {
    const r = calculateCirculator({
      powerKw: 10,
      deltaTK: 10,
      system: 'ufh',
      headMode: 'length',
      lengthM: 100,
      rPaPerM: 100,
      fittingsPercent: 30,
    });
    expect(r.headM).toBeCloseTo(1.325, 3);
  });

  it('empfiehlt die Regelungsart je Anlagentyp', () => {
    const base = { powerKw: 5, deltaTK: 7, headMode: 'direct' as const, headM: 3 };
    expect(calculateCirculator({ ...base, system: 'radiator' }).controlMode).toBe('proportional');
    expect(calculateCirculator({ ...base, system: 'ufh' }).controlMode).toBe('constant');
    expect(calculateCirculator({ ...base, system: 'heatpump' }).controlMode).toBe('constantCurve');
  });

  it('weist ungültige Eingaben ab', () => {
    const ok = { deltaTK: 10, system: 'ufh' as const, headMode: 'direct' as const, headM: 2 };
    expect(() => calculateCirculator({ ...ok, powerKw: 0 })).toThrow();
    expect(() => calculateCirculator({ ...ok, powerKw: 5, deltaTK: 0 })).toThrow();
    expect(() => calculateCirculator({ ...ok, powerKw: 5, headM: -1 })).toThrow();
    expect(() =>
      calculateCirculator({ ...ok, powerKw: 5, system: 'invalid' as never })
    ).toThrow();
    expect(() => systemCurve(0, 2)).toThrow();
    expect(() => systemCurve(2, 2, 0)).toThrow();
  });

  it('Anlagenkennlinie geht durch den Betriebspunkt und ist quadratisch', () => {
    const c = systemCurve(2, 4);
    expect(c[0]).toEqual({ x: 0, y: 0 });
    const half = c.find((pt) => Math.abs(pt.x - 1.5) < 1e-9);
    expect(half?.y).toBeCloseTo(4 * 0.5625, 6);
  });
});
