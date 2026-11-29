import { describe, expect, it } from 'vitest';
import { PIPE_SERIES } from './pipeSizing';
import { calculatePipeVolume, litersPerMeter } from './pipeVolume';

describe('calculatePipeVolume', () => {
  it('Profipress 28×1,5 (di 25 mm), 100 m → 0,491 l/m, 49,1 l', () => {
    const di = PIPE_SERIES.profipress.find((d) => d.label === '28×1,5')!.innerMm;
    const r = calculatePipeVolume(di, 100);
    expect(r.litersPerMeter).toBeCloseTo(0.491, 3);
    expect(r.totalLiters).toBeCloseTo(49.09, 2);
  });
  it('DN 100 (100 mm) → 7,85 l/m', () => {
    expect(litersPerMeter(100)).toBeCloseTo(7.854, 3);
  });
  it('Raxofix 20×2,8 (14,4 mm): 0,163 l/m', () => {
    const di = PIPE_SERIES.raxofix.find((d) => d.label === '20×2,8')!.innerMm;
    expect(litersPerMeter(di)).toBeCloseTo(0.163, 3);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculatePipeVolume(0, 10)).toThrow();
    expect(() => calculatePipeVolume(25, 0)).toThrow();
    expect(() => litersPerMeter(NaN)).toThrow();
  });
});
