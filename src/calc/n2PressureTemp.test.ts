import { describe, expect, it } from 'vitest';
import { calculateN2Pressure } from './n2PressureTemp';

describe('calculateN2Pressure', () => {
  it('30 bar (ü) bei 20 °C → bei 0 °C ca. 27,88 bar (ü)', () => {
    const r = calculateN2Pressure(30, 20, 0, null);
    expect(r.targetBar).toBeCloseTo(27.88, 2);
    expect(r.deviationBar).toBeNull();
    expect(r.status).toBeNull();
  });
  it('gleiche Temperatur → gleicher Druck', () => {
    expect(calculateN2Pressure(25, 15, 15, null).targetBar).toBeCloseTo(25, 9);
  });
  it('wärmer → höherer Druck: 10 bar bei 10 °C → 25 °C ca. 10,58 bar', () => {
    expect(calculateN2Pressure(10, 10, 25, null).targetBar).toBeCloseTo(10.58, 2);
  });
  it('Istdruck passend zur Temperatur → ok', () => {
    const r = calculateN2Pressure(30, 20, 0, 27.9);
    expect(r.status).toBe('ok');
    expect(r.deviationBar).toBeCloseTo(0.02, 2);
  });
  it('Istdruck deutlich zu niedrig → critical mit Leck-Hinweis', () => {
    const r = calculateN2Pressure(30, 20, 0, 26.5);
    expect(r.status).toBe('critical');
    expect(r.deviationBar).toBeLessThan(0);
    expect(r.hint).toContain('Leck');
  });
  it('mittlere Abweichung → warn', () => {
    expect(calculateN2Pressure(30, 20, 0, 27.5).status).toBe('warn');
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateN2Pressure(-1, 20, 0, null)).toThrow();
    expect(() => calculateN2Pressure(30, -300, 0, null)).toThrow();
    expect(() => calculateN2Pressure(30, 20, 0, -2)).toThrow();
  });
});
