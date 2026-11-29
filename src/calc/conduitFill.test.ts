import { describe, expect, it } from 'vitest';
import { CABLE_TYPES, CONDUITS, calculateConduitFill } from './conduitFill';

describe('calculateConduitFill', () => {
  it('2× NYM 3×1,5 (9 mm) in M25 (19 mm) → ≈ 44,9 %, warn', () => {
    const r = calculateConduitFill({ kind: 'conduit', innerMm: 19 }, [{ diameterMm: 9, count: 2 }]);
    expect(r.fillPercent).toBeCloseTo(44.88, 1);
    expect(r.status).toBe('warn');
  });
  it('1× NYM 3×1,5 in M25 → ok', () => {
    expect(
      calculateConduitFill({ kind: 'conduit', innerMm: 19 }, [{ diameterMm: 9, count: 1 }]).status
    ).toBe('ok');
  });
  it('3× NYM 5×2,5 (12 mm) in M25 → über 60 %, critical', () => {
    const r = calculateConduitFill({ kind: 'conduit', innerMm: 19 }, [
      { diameterMm: 12, count: 3 },
    ]);
    expect(r.fillPercent).toBeCloseTo(119.7, 0);
    expect(r.status).toBe('critical');
  });
  it('Rechteckkanal 60×40: 4× CAT7 + 2× YSLY', () => {
    const r = calculateConduitFill({ kind: 'channel', widthMm: 60, heightMm: 40 }, [
      { diameterMm: 7.5, count: 4 },
      { diameterMm: 7, count: 2 },
    ]);
    expect(r.containerAreaMm2).toBe(2400);
    expect(r.cableCount).toBe(6);
    expect(r.fillPercent).toBeCloseTo(10.57, 1);
    expect(r.status).toBe('ok');
  });
  it('gemischte Kabel summieren die Flächen', () => {
    const r = calculateConduitFill({ kind: 'conduit', innerMm: 42 }, [
      { diameterMm: 10, count: 1 },
      { diameterMm: 16, count: 1 },
    ]);
    expect(r.cableAreaMm2).toBeCloseTo((Math.PI / 4) * (100 + 256), 6);
  });
  it('erkennt mechanisch zu dicke Leitungen auch bei kleinem Flächen-Füllgrad', () => {
    const r = calculateConduitFill({ kind: 'channel', widthMm: 200, heightMm: 10 }, [
      { diameterMm: 12, count: 1 },
    ]);
    expect(r.fillPercent).toBeLessThan(10);
    expect(r.exceedsDimension).toBe(true);
    expect(r.status).toBe('critical');
  });
  it('Tabellen sind vollständig', () => {
    expect(CONDUITS.map((c) => c.innerMm)).toEqual([11, 14, 19, 25, 33, 42]);
    expect(CABLE_TYPES).toHaveLength(6);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() =>
      calculateConduitFill({ kind: 'conduit', innerMm: 0 }, [{ diameterMm: 9, count: 1 }])
    ).toThrow();
    expect(() =>
      calculateConduitFill({ kind: 'channel', widthMm: 0, heightMm: 40 }, [
        { diameterMm: 9, count: 1 },
      ])
    ).toThrow();
    expect(() => calculateConduitFill({ kind: 'conduit', innerMm: 19 }, [])).toThrow();
    expect(() =>
      calculateConduitFill({ kind: 'conduit', innerMm: 19 }, [{ diameterMm: 9, count: -1 }])
    ).toThrow();
  });
});
