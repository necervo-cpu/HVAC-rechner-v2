/** Modbus-Register (16 Bit) umrechnen. Reine Rechenlogik. */

export type RegisterFormat = 'dec' | 'hex' | 'bin';

export const SCALE_FACTORS = [1, 0.1, 0.01, 0.001] as const;

export interface RegisterResult {
  uint16: number;
  int16: number;
  hex: string;
  /** 16 Bit in 4er-Blöcken */
  binary: string;
  highByte: number;
  lowByte: number;
  scaledSigned: number;
  scaledUnsigned: number;
}

export function parseRegister(text: string, format: RegisterFormat): number {
  const t = text.trim().replace(/\s+/g, '').replace(/−/g, '-');
  if (t === '') throw new Error('Wert eingeben.');
  if (format === 'hex') {
    const digits = t.replace(/^0x/i, '');
    if (!/^[0-9a-f]{1,4}$/i.test(digits))
      throw new Error('Hex-Wert mit höchstens 4 Stellen eingeben (0–FFFF).');
    return parseInt(digits, 16);
  }
  if (format === 'bin') {
    const digits = t.replace(/^0b/i, '');
    if (!/^[01]{1,16}$/.test(digits))
      throw new Error('Binärwert mit höchstens 16 Stellen eingeben (nur 0 und 1).');
    return parseInt(digits, 2);
  }
  if (!/^[+-]?\d+$/.test(t)) throw new Error('Ganze Zahl eingeben.');
  const n = Number(t);
  if (n < -32768 || n > 65535) throw new Error('Wert außerhalb von −32768 bis 65535.');
  return n < 0 ? n + 65536 : n;
}

export function convertRegister(
  text: string,
  format: RegisterFormat,
  factor: number
): RegisterResult {
  if (!Number.isFinite(factor) || factor <= 0)
    throw new Error('Skalierungsfaktor muss größer als 0 sein.');
  const uint16 = parseRegister(text, format);
  const int16 = uint16 >= 32768 ? uint16 - 65536 : uint16;
  const bin = uint16.toString(2).padStart(16, '0');
  const round = (v: number) => Number(v.toFixed(6));
  return {
    uint16,
    int16,
    hex: `0x${uint16.toString(16).toUpperCase().padStart(4, '0')}`,
    binary: bin.replace(/(.{4})(?=.)/g, '$1 '),
    highByte: uint16 >> 8,
    lowByte: uint16 & 0xff,
    scaledSigned: round(int16 * factor),
    scaledUnsigned: round(uint16 * factor),
  };
}
