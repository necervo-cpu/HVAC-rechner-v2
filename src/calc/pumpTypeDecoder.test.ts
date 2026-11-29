import { describe, expect, it } from 'vitest';
import { decodePumpType } from './pumpTypeDecoder';

describe('decodePumpType', () => {
  it('25-60 N 180 → DN 25, G 1½", 6,0 m, 180 mm, Edelstahl / Trinkwasser', () => {
    const r = decodePumpType('25-60 N 180');
    expect(r.nominalSize).toBe(25);
    expect(r.connection).toBe('G 1½" (Rohr Rp 1")');
    expect(r.maxHeadM).toBe(6);
    expect(r.buildLengthMm).toBe(180);
    expect(r.materialLabel).toBe('Edelstahl');
    expect(r.materialUse).toContain('Trinkwasser');
  });
  it('Standard ohne Kürzel ist Grauguss für Heizung', () => {
    const r = decodePumpType('32-80 180');
    expect(r.connection).toBe('G 2" (Rohr Rp 1¼")');
    expect(r.maxHeadM).toBe(8);
    expect(r.material).toBe('standard');
  });
  it('15-14 B: 1,4 m, Bronze, Baulänge nicht angegeben', () => {
    const r = decodePumpType('15-14 B');
    expect(r.maxHeadM).toBeCloseTo(1.4, 9);
    expect(r.material).toBe('B');
    expect(r.buildLengthMm).toBeNull();
  });
  it('ab DN 40 gilt Flansch; Baulängen 80/340 mm und Kennzeichen F werden erkannt', () => {
    expect(decodePumpType('40-120 250').connection).toContain('Flansch');
    expect(decodePumpType('40-120 F 220').connection).toContain('Flansch');
    expect(decodePumpType('15-14 B 80').buildLengthMm).toBe(80);
    expect(decodePumpType('65-120 F 340').buildLengthMm).toBe(340);
  });
  it('ist unempfindlich gegen Klein- und Großschreibung und Leerzeichen', () => {
    expect(decodePumpType('  25-60  n  180 ').material).toBe('N');
  });
  it('weist unbekannte und doppelte Eingaben ab', () => {
    expect(() => decodePumpType('abc')).toThrow();
    expect(() => decodePumpType('26-60 180')).toThrow();
    expect(() => decodePumpType('25-60 X')).toThrow();
    expect(() => decodePumpType('25-60 999')).toThrow();
    expect(() => decodePumpType('25-60 N B')).toThrow();
    expect(() => decodePumpType('25-60 130 180')).toThrow();
  });
});
