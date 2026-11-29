import { describe, expect, it } from 'vitest';
import {
  activeBits,
  formatBinaryWord,
  formatHexWord,
  parseStatusWord,
  toggleBit,
  wordFromBits,
} from './bitmaskDecoder';

describe('bitmaskDecoder', () => {
  it('Dezimal 5 → Bits [0, 2], Hex 0x0005', () => {
    expect(activeBits(5)).toEqual([0, 2]);
    expect(formatHexWord(5)).toBe('0x0005');
    expect(formatBinaryWord(5)).toBe('0000 0000 0000 0101');
  });
  it('parseStatusWord: Dezimal, Hex mit Präfix und Suffix, Grenzen', () => {
    expect(parseStatusWord('5')).toBe(5);
    expect(parseStatusWord('0x0005')).toBe(5);
    expect(parseStatusWord('0XFF')).toBe(255);
    expect(parseStatusWord('1Fh')).toBe(31);
    expect(parseStatusWord('65535')).toBe(65535);
    expect(parseStatusWord('0xFFFF')).toBe(65535);
    expect(parseStatusWord('65536')).toBeNull();
    expect(parseStatusWord('0x10000')).toBeNull();
    expect(parseStatusWord('')).toBeNull();
    expect(parseStatusWord('abc')).toBeNull();
    expect(parseStatusWord('-1')).toBeNull();
  });
  it('beide Richtungen sind konsistent', () => {
    for (const v of [0, 1, 5, 255, 0x8000, 0xabcd, 65535])
      expect(wordFromBits(activeBits(v))).toBe(v);
  });
  it('toggleBit schaltet um und ist selbstinvers', () => {
    expect(toggleBit(5, 1)).toBe(7);
    expect(toggleBit(7, 1)).toBe(5);
    expect(toggleBit(0, 15)).toBe(0x8000);
  });
  it('ungültige Bit-Nummern werfen Fehler', () => {
    expect(() => toggleBit(0, 16)).toThrow();
    expect(() => wordFromBits([-1])).toThrow();
    expect(() => activeBits(70000)).toThrow();
  });
});
