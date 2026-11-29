import { describe, expect, it } from 'vitest';
import {
  REFRIGERANT_PIPES,
  calculateRefrigerantPipeVolume,
  lineVolume,
} from './refrigerantPipeVolume';

describe('calculateRefrigerantPipeVolume', () => {
  it('1/4" + 1/2", 10 m → 0,177 l, 0,968 l, gesamt ≈ 1,15 l', () => {
    const r = calculateRefrigerantPipeVolume('1/4', '1/2', 10);
    expect(r.liquid.liters).toBeCloseTo(0.177, 3);
    expect(r.suction.liters).toBeCloseTo(0.968, 3);
    expect(r.total.liters).toBeCloseTo(1.145, 3);
    expect(r.total.cm3).toBeCloseTo(1145, 0);
  });
  it('1 1/8", 1 m → 0,533 l', () => {
    expect(lineVolume(26.04, 1).liters).toBeCloseTo(0.5326, 3);
  });
  it('Tabelle hat 7 aufsteigende Größen', () => {
    expect(REFRIGERANT_PIPES).toHaveLength(7);
    for (let i = 1; i < REFRIGERANT_PIPES.length; i++) {
      expect(REFRIGERANT_PIPES[i].innerMm).toBeGreaterThan(REFRIGERANT_PIPES[i - 1].innerMm);
    }
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculateRefrigerantPipeVolume('1/4', '1/2', 0)).toThrow();
    expect(() => calculateRefrigerantPipeVolume('9/9' as never, '1/2', 10)).toThrow();
    expect(() => lineVolume(0, 5)).toThrow();
  });
});
