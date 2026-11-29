import { describe, expect, it } from 'vitest';
import { ptFromGauge, ptFromTemperature, pressureAbsBar } from './ptChart';

describe('ptChart', () => {
  it('R32 bei 0 °C ≈ 7,1 bar (ü)', () => {
    expect(ptFromTemperature('R32', 0).gaugeBar).toBeCloseTo(7.1, 1);
  });
  it('R410A bei 0 °C ≈ 7,0 bar (ü)', () => {
    expect(ptFromTemperature('R410A', 0).gaugeBar).toBeCloseTo(7.0, 1);
  });
  it('R134a bei 0 °C ≈ 1,9 bar (ü)', () => {
    expect(ptFromTemperature('R134a', 0).gaugeBar).toBeCloseTo(1.9, 1);
  });
  it('R290 bei 0 °C ≈ 3,7 bar (ü), R404A ≈ 5,0 bar (ü)', () => {
    expect(ptFromTemperature('R290', 0).gaugeBar).toBeCloseTo(3.73, 1);
    expect(ptFromTemperature('R404A', 0).gaugeBar).toBeCloseTo(4.99, 1);
  });
  it('Umkehrung: R32 bei 7,118 bar (ü) → 0 °C', () => {
    expect(ptFromGauge('R32', 7.118).tempC).toBeCloseTo(0, 1);
  });
  it('Hin und zurück ist stimmig, auch zwischen den Stützpunkten', () => {
    for (const id of ['R32', 'R410A', 'R454B', 'R290', 'R134a', 'R404A', 'R407C'] as const) {
      for (const t of [-33, -12.5, 3, 27.5, 61]) {
        const g = ptFromTemperature(id, t).gaugeBar;
        expect(ptFromGauge(id, g).tempC).toBeCloseTo(t, 6);
      }
    }
  });
  it('Interpolation ist monoton steigend', () => {
    let prev = 0;
    for (let t = -40; t <= 65; t += 1) {
      const p = pressureAbsBar('R410A', t);
      expect(p).toBeGreaterThan(prev);
      prev = p;
    }
  });
  it('Gleitkältemittel: Siedepunkt-Druck liegt über dem Taupunkt-Druck (R407C bei 0 °C)', () => {
    const dew = ptFromTemperature('R407C', 0, 'dew');
    const bub = ptFromTemperature('R407C', 0, 'bubble');
    expect(bub.absBar).toBeGreaterThan(dew.absBar + 0.5);
    expect(dew.glide).toBe(true);
  });
  it('R32 liegt über R410A, R410A über R454B bei gleicher Temperatur', () => {
    expect(pressureAbsBar('R32', 20)).toBeGreaterThan(pressureAbsBar('R410A', 20));
    expect(pressureAbsBar('R410A', 20)).toBeGreaterThan(pressureAbsBar('R454B', 20));
  });
  it('Werte außerhalb des Bereichs werfen Fehler', () => {
    expect(() => ptFromTemperature('R32', -45)).toThrow();
    expect(() => ptFromTemperature('R32', 70)).toThrow();
    expect(() => ptFromGauge('R32', 100)).toThrow();
    expect(() => ptFromGauge('R32', -0.9)).toThrow();
    expect(() => ptFromTemperature('R999' as never, 0)).toThrow();
  });
});
