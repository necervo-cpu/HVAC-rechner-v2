import { describe, expect, it } from 'vitest';
import { addSoundLevels, levelAtDistance } from './soundLevel';

describe('soundLevel', () => {
  it('50 + 50 dB(A) → 53,0 dB(A)', () => {
    expect(addSoundLevels([50, 50])).toBeCloseTo(53.01, 2);
  });
  it('drei gleiche Quellen +4,8 dB, vier +6,0 dB', () => {
    expect(addSoundLevels([40, 40, 40])).toBeCloseTo(44.77, 2);
    expect(addSoundLevels([40, 40, 40, 40])).toBeCloseTo(46.02, 2);
  });
  it('große Pegeldifferenz: 60 + 40 ≈ 60,04 dB', () => {
    expect(addSoundLevels([60, 40])).toBeCloseTo(60.04, 2);
  });
  it('60 dB(A) bei 1 m → 40,0 dB(A) bei 10 m', () => {
    expect(levelAtDistance(60, 1, 10)).toBeCloseTo(40, 9);
  });
  it('Abstandsverdopplung −6 dB, näher heran steigt der Pegel', () => {
    expect(levelAtDistance(60, 1, 2)).toBeCloseTo(53.98, 2);
    expect(levelAtDistance(60, 4, 1)).toBeCloseTo(72.04, 2);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => addSoundLevels([50])).toThrow();
    expect(() => addSoundLevels([50, 50, 50, 50, 50])).toThrow();
    expect(() => addSoundLevels([50, NaN])).toThrow();
    expect(() => addSoundLevels([1000000, 1000000])).toThrow();
    expect(() => levelAtDistance(60, 0, 10)).toThrow();
    expect(() => levelAtDistance(60, 1, -2)).toThrow();
  });
});
