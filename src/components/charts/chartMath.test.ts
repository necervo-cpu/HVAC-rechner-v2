import { describe, expect, it } from 'vitest';
import {
  formatAxis,
  linearScale,
  logScale,
  niceLogTicks,
  niceTicks,
  pathFromPoints,
  percentOf,
} from './chartMath';

describe('niceTicks', () => {
  it('rundet auf gleichmäßige Schritte', () => {
    const a = niceTicks(0.3, 9.4, 4);
    expect(a.min).toBe(0);
    expect(a.max).toBe(10);
    expect(a.ticks).toEqual([0, 2.5, 5, 7.5, 10]);
  });
  it('Temperaturbereich −20 … 20 °C', () => {
    const a = niceTicks(-20, 20, 4);
    expect(a.ticks[0]).toBe(-20);
    expect(a.ticks[a.ticks.length - 1]).toBe(20);
  });
  it('gleiche Werte ergeben eine gültige Achse', () => {
    const a = niceTicks(5, 5);
    expect(a.max).toBeGreaterThan(a.min);
  });
  it('vertauschte oder ungültige Eingaben', () => {
    expect(niceTicks(10, 0).min).toBe(0);
    expect(niceTicks(NaN, 3).ticks).toEqual([0, 1]);
  });
});

describe('niceLogTicks', () => {
  it('Zehnerpotenzen um die Werte', () => {
    const a = niceLogTicks(120, 45000);
    expect(a.ticks).toEqual([100, 1000, 10000, 100000]);
    expect(a.min).toBe(100);
    expect(a.max).toBe(100000);
  });
  it('Werte innerhalb einer Dekade ergeben zwei Ticks', () => {
    expect(niceLogTicks(10, 10).ticks).toEqual([10, 100]);
  });
});

describe('Skalen und Pfad', () => {
  it('linearScale, auch umgekehrt', () => {
    expect(linearScale(0, 10, 0, 100)(5)).toBe(50);
    expect(linearScale(20, -20, 0, 100)(0)).toBe(50);
    expect(linearScale(5, 5, 7, 9)(5)).toBe(7);
  });
  it('logScale: Mitte einer Dekade', () => {
    expect(logScale(1, 100, 0, 100)(10)).toBeCloseTo(50, 9);
  });
  it('pathFromPoints überspringt ungültige Punkte', () => {
    expect(
      pathFromPoints([
        { x: 0, y: 1 },
        { x: NaN, y: 2 },
        { x: 3, y: 4 },
      ])
    ).toBe('M0.00 1.00 L3.00 4.00');
    expect(pathFromPoints([])).toBe('');
  });
});

describe('formatAxis und percentOf', () => {
  it('deutsche Kurzformate', () => {
    expect(formatAxis(2.5)).toBe('2,5');
    expect(formatAxis(-20)).toBe('−20');
    expect(formatAxis(120)).toBe('120');
    expect(formatAxis(12500)).toBe('12,5k');
  });
  it('percentOf begrenzt auf 0–100', () => {
    expect(percentOf(5, 0, 10)).toBe(50);
    expect(percentOf(-3, 0, 10)).toBe(0);
    expect(percentOf(30, 0, 10)).toBe(100);
    expect(percentOf(1, 1, 1)).toBe(0);
    expect(percentOf(NaN, 0, 10)).toBe(0);
  });
});
