import { describe, expect, it } from 'vitest';
import { CABLE_TYPES, CABLE_TYPE_IDS, calculateCableWeight } from './cableWeight';

describe('calculateCableWeight', () => {
  it('100 m NYM-J 5×2,5 → 12,0 kg Kupfer, 25,0 kg gesamt', () => {
    const r = calculateCableWeight('nym5x2_5', 100);
    expect(r.copperKg).toBeCloseTo(12, 9);
    expect(r.totalKg).toBeCloseTo(25, 9);
    expect(r.copperSharePercent).toBeCloseTo(48, 9);
  });
  it('Kupfer ist bei jedem Typ leichter als das Gesamtgewicht', () => {
    for (const id of CABLE_TYPE_IDS)
      expect(CABLE_TYPES[id].copperKgPerKm).toBeLessThan(CABLE_TYPES[id].weightKgPerKm);
  });
  it('Kupferzahl liegt nahe dem theoretischen Wert (Adern · Querschnitt · 8,9 kg/dm³ ±15 %)', () => {
    const theo: Record<string, number> = {
      nym3x1_5: 3 * 1.5,
      nym5x1_5: 5 * 1.5,
      nym5x2_5: 5 * 2.5,
      nym5x6: 30,
      nym5x10: 50,
      nyy5x16: 80,
      ysly5x075: 3.75,
      nym7x1_5: 10.5,
    };
    for (const id of CABLE_TYPE_IDS)
      expect(CABLE_TYPES[id].copperKgPerKm / (theo[id] * 8.9)).toBeGreaterThan(0.85);
    for (const id of CABLE_TYPE_IDS)
      expect(CABLE_TYPES[id].copperKgPerKm / (theo[id] * 8.9)).toBeLessThan(1.2);
  });
  it('ungültige Länge wirft Fehler', () => {
    expect(() => calculateCableWeight('nym5x2_5', 0)).toThrow();
  });
});
