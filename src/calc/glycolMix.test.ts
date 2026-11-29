import { describe, expect, it } from 'vitest';
import { calculateGlycolMix, glycolVolumePercent } from './glycolMix';

describe('calculateGlycolMix', () => {
  it('100 l, Ethylenglykol, −20 °C → 34 l Glykol + 66 l Wasser', () => {
    const r = calculateGlycolMix(100, 'ethylene', -20);
    expect(r.volumePercent).toBe(34);
    expect(r.glycolL).toBeCloseTo(34, 9);
    expect(r.waterL).toBeCloseTo(66, 9);
  });
  it('Propylenglykol braucht bei gleichem Frostschutz mehr Konzentrat', () => {
    expect(glycolVolumePercent('propylene', -20)).toBeGreaterThan(
      glycolVolumePercent('ethylene', -20)
    );
  });
  it('Anteil steigt mit tieferem Frostschutz', () => {
    for (const t of ['ethylene', 'propylene'] as const) {
      let prev = 0;
      for (const f of [-10, -15, -20, -25, -30, -35]) {
        const v = glycolVolumePercent(t, f);
        expect(v).toBeGreaterThan(prev);
        prev = v;
      }
    }
  });
  it('Zwischenwerte werden linear interpoliert', () => {
    expect(glycolVolumePercent('ethylene', -17.5)).toBeCloseTo(31, 9);
  });
  it('cp sinkt mit dem Glykolanteil und wird über Stützpunkte interpoliert', () => {
    const lo = calculateGlycolMix(100, 'ethylene', -10).cpKjPerKgK;
    const hi = calculateGlycolMix(100, 'ethylene', -35).cpKjPerKgK;
    expect(hi).toBeLessThan(lo);
    expect(lo).toBeLessThan(4.18);
    // 34 % Ethylenglykol: 3,74 + 0,4 * (3,55 - 3,74) = 3,664 kJ/(kg·K)
    expect(calculateGlycolMix(100, 'ethylene', -20).cpKjPerKgK).toBeCloseTo(3.664, 3);
    // 40 % Propylenglykol bei -20 °C = 3,68 kJ/(kg·K)
    expect(calculateGlycolMix(100, 'propylene', -20).cpKjPerKgK).toBeCloseTo(3.68, 3);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateGlycolMix(0, 'ethylene', -20)).toThrow();
    expect(() => calculateGlycolMix(100, 'ethylene', -5)).toThrow();
    expect(() => calculateGlycolMix(100, 'ethylene', -40)).toThrow();
    expect(() => calculateGlycolMix(100, 'xx' as never, -20)).toThrow();
  });
});
