import { describe, expect, it } from 'vitest';
import { FLOW_M3H_SCALE, createSteppedScale } from './steppedScale';

describe('FLOW_M3H_SCALE', () => {
  const s = FLOW_M3H_SCALE;

  it('hat 127 Schritte von 50 bis 20.000 m³/h', () => {
    expect(s.min).toBe(50);
    expect(s.max).toBe(20000);
    expect(s.stepCount).toBe(45 + 30 + 32 + 20);
    expect(s.indexToValue(0)).toBe(50);
    expect(s.indexToValue(s.stepCount)).toBe(20000);
  });

  it('springt in den geforderten Schrittweiten', () => {
    // 50 – 500: 10er
    expect(s.indexToValue(1)).toBe(60);
    expect(s.indexToValue(45)).toBe(500);
    // 500 – 2.000: 50er
    expect(s.indexToValue(46)).toBe(550);
    expect(s.indexToValue(75)).toBe(2000);
    // 2.000 – 10.000: 250er
    expect(s.indexToValue(76)).toBe(2250);
    expect(s.indexToValue(107)).toBe(10000);
    // 10.000 – 20.000: 500er
    expect(s.indexToValue(108)).toBe(10500);
  });

  it('Werte an den Abschnittsgrenzen liegen genau auf ganzzahligen Positionen', () => {
    expect(s.valueToIndex(500)).toBe(45);
    expect(s.valueToIndex(2000)).toBe(75);
    expect(s.valueToIndex(10000)).toBe(107);
    expect(s.valueToIndex(20000)).toBe(127);
  });

  it('Hin- und Rückrechnung über alle Schritte', () => {
    for (let i = 0; i <= s.stepCount; i++) {
      expect(s.valueToIndex(s.indexToValue(i))).toBeCloseTo(i, 9);
    }
  });

  it('bildet Werte zwischen den Stufen gebrochen ab (manuelle Eingabe bleibt exakt anzeigbar)', () => {
    expect(s.valueToIndex(183)).toBeCloseTo(13.3, 9);
    expect(s.valueToIndex(1275)).toBeCloseTo(45 + 15.5, 9);
  });

  it('begrenzt Werte und Indizes', () => {
    expect(s.valueToIndex(10)).toBe(0);
    expect(s.valueToIndex(99999)).toBe(127);
    expect(s.indexToValue(-5)).toBe(50);
    expect(s.indexToValue(500)).toBe(20000);
  });

  it('ist streng monoton steigend', () => {
    let prev = -Infinity;
    for (let i = 0; i <= s.stepCount; i++) {
      const v = s.indexToValue(i);
      expect(v).toBeGreaterThan(prev);
      prev = v;
    }
  });

  it('gibt der unteren KWL-Hälfte des Reglers deutlich mehr Auflösung', () => {
    // 500 m³/h liegen bei ~35 % der Slider-Position, 2.000 m³/h bei ~59 %
    expect(s.valueToIndex(500) / s.stepCount).toBeGreaterThan(0.3);
    expect(s.valueToIndex(2000) / s.stepCount).toBeGreaterThan(0.55);
  });
});

describe('createSteppedScale: Validierung', () => {
  it('lehnt leere, lückenhafte und unpassende Abschnitte ab', () => {
    expect(() => createSteppedScale([])).toThrow();
    expect(() =>
      createSteppedScale([
        { from: 0, to: 10, step: 1 },
        { from: 12, to: 20, step: 1 },
      ])
    ).toThrow(/lückenlos/);
    expect(() => createSteppedScale([{ from: 0, to: 10, step: 3 }])).toThrow(/Vielfaches/);
    expect(() => createSteppedScale([{ from: 0, to: 10, step: 0 }])).toThrow();
  });
});
