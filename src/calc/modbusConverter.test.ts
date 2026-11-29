import { describe, expect, it } from 'vitest';
import { convertRegister } from './modbusConverter';

describe('convertRegister', () => {
  it('0xFFEC → UInt16 65516, Int16 −20, ×0,1 → −2,0', () => {
    const r = convertRegister('0xFFEC', 'hex', 0.1);
    expect(r.uint16).toBe(65516);
    expect(r.int16).toBe(-20);
    expect(r.scaledSigned).toBeCloseTo(-2, 9);
    expect(r.hex).toBe('0xFFEC');
    expect(r.binary).toBe('1111 1111 1110 1100');
    expect(r.highByte).toBe(255);
    expect(r.lowByte).toBe(236);
  });
  it('Dezimal negativ: −20 → 0xFFEC', () => {
    expect(convertRegister('-20', 'dec', 1).hex).toBe('0xFFEC');
  });
  it('Hex ohne Präfix und Kleinbuchstaben', () => {
    expect(convertRegister('ff', 'hex', 1).uint16).toBe(255);
  });
  it('Binär mit Leerzeichen', () => {
    expect(convertRegister('0000 0001 0000 0000', 'bin', 1).uint16).toBe(256);
  });
  it('Skalierung ×0,01 und ×0,001 ohne Rundungsrauschen', () => {
    expect(convertRegister('2345', 'dec', 0.01).scaledSigned).toBe(23.45);
    expect(convertRegister('2345', 'dec', 0.001).scaledSigned).toBe(2.345);
  });
  it('Grenzen: 32767 / 32768 / 65535', () => {
    expect(convertRegister('32767', 'dec', 1).int16).toBe(32767);
    expect(convertRegister('32768', 'dec', 1).int16).toBe(-32768);
    expect(convertRegister('65535', 'dec', 1).int16).toBe(-1);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => convertRegister('', 'dec', 1)).toThrow();
    expect(() => convertRegister('70000', 'dec', 1)).toThrow();
    expect(() => convertRegister('-40000', 'dec', 1)).toThrow();
    expect(() => convertRegister('12.5', 'dec', 1)).toThrow();
    expect(() => convertRegister('0x12345', 'hex', 1)).toThrow();
    expect(() => convertRegister('1012', 'bin', 1)).toThrow();
    expect(() => convertRegister('5', 'dec', 0)).toThrow();
  });
});
