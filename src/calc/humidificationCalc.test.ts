import { describe, expect, it } from 'vitest';
import { absoluteHumidityGPerKg, calculateHumidification } from './humidificationCalc';

describe('absoluteHumidityGPerKg', () => {
  it('20 °C / 50 % → ca. 7,2 g/kg', () => {
    expect(absoluteHumidityGPerKg(20, 50)).toBeCloseTo(7.24, 1);
  });
  it('22 °C / 50 % → ca. 8,2 g/kg, 0 % → 0', () => {
    expect(absoluteHumidityGPerKg(22, 50)).toBeCloseTo(8.2, 1);
    expect(absoluteHumidityGPerKg(20, 0)).toBe(0);
  });
  it('unter 0 °C wird über Eis gerechnet (−10 °C / 100 % ≈ 1,60 g/kg)', () => {
    expect(absoluteHumidityGPerKg(-10, 100)).toBeCloseTo(1.6, 1);
  });
});

describe('calculateHumidification', () => {
  it('x2 > x1 → Befeuchten (kg/h > 0): 1000 m³/h, 20 °C / 30 % → 22 °C / 50 %', () => {
    const r = calculateHumidification(1000, 20, 30, 22, 50);
    expect(r.mode).toBe('humidify');
    expect(r.massKgH).toBeGreaterThan(0);
    expect(r.massKgH).toBeCloseTo((1000 * 1.2 * (r.x2 - r.x1)) / 1000, 9);
    expect(r.massKgH).toBeCloseTo(4.4, 0);
  });
  it('x2 < x1 → Entfeuchten (kg/h < 0)', () => {
    const r = calculateHumidification(1000, 26, 60, 22, 45);
    expect(r.mode).toBe('dehumidify');
    expect(r.massKgH).toBeLessThan(0);
  });
  it('x2 = x1 → 0 kg/h', () => {
    const r = calculateHumidification(1000, 20, 50, 20, 50);
    expect(r.massKgH).toBe(0);
    expect(r.mode).toBe('none');
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateHumidification(0, 20, 50, 22, 50)).toThrow();
    expect(() => calculateHumidification(1000, 20, 101, 22, 50)).toThrow();
    expect(() => calculateHumidification(1000, 80, 50, 22, 50)).toThrow();
  });
});
