import { describe, expect, it } from 'vitest';
import { convertAll } from './hvacUnits';

const get = (list: ReturnType<typeof convertAll>, id: string) =>
  list.find((u) => u.id === id)!.value;

describe('convertAll', () => {
  it('100 Pa → 1,0 mbar, 0,001 bar, 10,20 mmWS', () => {
    const r = convertAll('pressure', 'Pa', 100);
    expect(get(r, 'mbar')).toBeCloseTo(1, 9);
    expect(get(r, 'bar')).toBeCloseTo(0.001, 9);
    expect(get(r, 'mmWS')).toBeCloseTo(10.197, 3);
    expect(get(r, 'kPa')).toBeCloseTo(0.1, 9);
  });
  it('1 bar → 14,50 psi, 100 kPa', () => {
    const r = convertAll('pressure', 'bar', 1);
    expect(get(r, 'psi')).toBeCloseTo(14.5038, 3);
    expect(get(r, 'kPa')).toBeCloseTo(100, 9);
  });
  it('360 m³/h → 100 l/s, 0,1 m³/s, 6000 l/min', () => {
    const r = convertAll('flow', 'm3h', 360);
    expect(get(r, 'ls')).toBeCloseTo(100, 9);
    expect(get(r, 'm3s')).toBeCloseTo(0.1, 9);
    expect(get(r, 'lmin')).toBeCloseTo(6000, 6);
  });
  it('1000 CFM ≈ 1699 m³/h; Rückrichtung konsistent', () => {
    const r = convertAll('flow', 'cfm', 1000);
    expect(get(r, 'm3h')).toBeCloseTo(1699.01, 2);
    expect(get(convertAll('flow', 'm3h', get(r, 'm3h')), 'cfm')).toBeCloseTo(1000, 6);
  });
  it('Eingabeeinheit bleibt unverändert; ungültiges wirft Fehler', () => {
    expect(get(convertAll('pressure', 'psi', 5), 'psi')).toBeCloseTo(5, 9);
    expect(() => convertAll('pressure', 'xx', 1)).toThrow();
    expect(() => convertAll('flow', 'm3h', NaN)).toThrow();
  });
});
