import { describe, expect, it } from 'vitest';
import { calculateDin1946 } from './din1946Flow';

describe('calculateDin1946', () => {
  it('100 m² → Nennlüftung 125, Feuchteschutz ca. 38, Intensiv ca. 163 m³/h', () => {
    const r = calculateDin1946(100);
    expect(r.nominalM3h).toBeCloseTo(125, 9);
    const byId = Object.fromEntries(r.stages.map((s) => [s.id, s.flowM3h]));
    expect(byId.moisture).toBeCloseTo(37.5, 9);
    expect(byId.reduced).toBeCloseTo(87.5, 9);
    expect(byId.nominal).toBeCloseTo(125, 9);
    expect(byId.intensive).toBeCloseTo(162.5, 9);
    expect(Math.round(byId.moisture)).toBe(38);
    expect(Math.round(byId.intensive)).toBe(163);
  });
  it('Altbau / geringer Wärmeschutz nutzt Faktor 0,4 für Feuchteschutz', () => {
    const r = calculateDin1946(100, 'low');
    const moisture = r.stages.find((s) => s.id === 'moisture');
    expect(moisture?.factor).toBe(0.4);
    expect(moisture?.flowM3h).toBeCloseTo(50, 9);
  });
  it('Stufen sind aufsteigend', () => {
    const f = calculateDin1946(75).stages.map((s) => s.flowM3h);
    for (let i = 1; i < f.length; i++) expect(f[i]).toBeGreaterThan(f[i - 1]);
  });
  it('Randwerte 30 m² und 300 m²', () => {
    expect(calculateDin1946(30).nominalM3h).toBeCloseTo(53.6, 6);
    expect(calculateDin1946(300).nominalM3h).toBeCloseTo(275, 6);
  });
  it('ungültige Fläche wirft Fehler', () => {
    expect(() => calculateDin1946(29)).toThrow();
    expect(() => calculateDin1946(301)).toThrow();
    expect(() => calculateDin1946(NaN)).toThrow();
  });
});
