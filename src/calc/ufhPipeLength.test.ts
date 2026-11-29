import { describe, expect, it } from 'vitest';
import { calculateUfhPipeLength } from './ufhPipeLength';

describe('calculateUfhPipeLength', () => {
  it('20 m², VA 15 cm (134 m) + 10 m/Kreis, max 100 m → 2 Kreise, 154 m gesamt, à 77 m', () => {
    const r = calculateUfhPipeLength(20, 15, 10, 100);
    expect(r.areaPipeM).toBeCloseTo(134, 9);
    expect(r.totalConnectionM).toBeCloseTo(20, 9);
    expect(r.totalPipeM).toBeCloseTo(154, 9);
    expect(r.circuits).toBe(2);
    expect(r.avgCircuitM).toBeCloseTo(77, 9);
    expect(r.status).toBe('ok');
  });
  it('genau 100 m → 1 Heizkreis', () => {
    expect(calculateUfhPipeLength(10, 10, 0, 100).circuits).toBe(1);
  });
  it('101 m → 2 Heizkreise', () => {
    expect(calculateUfhPipeLength(10, 10, 1, 100).circuits).toBe(2);
  });
  it('Anbindeleitung wird pro Kreis addiert und erzwingt bei langer Anbindung mehr Kreise', () => {
    // 100 m² bei VA 10 (100 m²? nein 10 m² = 100 m Rohr), Anbindung 20 m, max 100 m -> Netto 80 m/Kreis -> 2 Kreise
    const r = calculateUfhPipeLength(10, 10, 20, 100);
    expect(r.circuits).toBe(2);
    expect(r.totalConnectionM).toBe(40);
    expect(r.totalPipeM).toBe(140);
    expect(r.avgCircuitM).toBe(70);
  });
  it('VA 10 cm braucht mehr Rohr als VA 20 cm', () => {
    expect(calculateUfhPipeLength(30, 10, 5, 100).totalPipeM).toBeGreaterThan(
      calculateUfhPipeLength(30, 20, 5, 100).totalPipeM
    );
  });
  it('ungültige Eingaben (inkl. Anbindung ≥ Max-Kreis) werfen Fehler', () => {
    expect(() => calculateUfhPipeLength(0, 15, 10, 100)).toThrow();
    expect(() => calculateUfhPipeLength(20, 15, -1, 100)).toThrow();
    expect(() => calculateUfhPipeLength(20, 15, 10, 0)).toThrow();
    expect(() => calculateUfhPipeLength(20, 15, 100, 100)).toThrow();
  });
});
