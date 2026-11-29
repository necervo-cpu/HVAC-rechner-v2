/** 16-Bit-Statuswort: Dezimal, Hex und einzelne Bits. Reine Rechenlogik. */

export const WORD_BITS = 16;
export const WORD_MAX = 0xffff;

/** Liest Dezimal („5“) oder Hex („0x0005“, „0005h“) ein. `null` bei ungültiger Eingabe oder außerhalb 0–65535. */
export function parseStatusWord(text: string): number | null {
  const t = text.trim().toLowerCase();
  if (t === '') return null;
  let value: number;
  if (/^0x[0-9a-f]{1,4}$/.test(t)) value = parseInt(t.slice(2), 16);
  else if (/^[0-9a-f]{1,4}h$/.test(t)) value = parseInt(t.slice(0, -1), 16);
  else if (/^\d{1,5}$/.test(t)) value = parseInt(t, 10);
  else return null;
  return value >= 0 && value <= WORD_MAX ? value : null;
}

export function formatHexWord(value: number): string {
  return `0x${value.toString(16).toUpperCase().padStart(4, '0')}`;
}

export function formatBinaryWord(value: number): string {
  const b = value.toString(2).padStart(WORD_BITS, '0');
  return `${b.slice(0, 4)} ${b.slice(4, 8)} ${b.slice(8, 12)} ${b.slice(12)}`;
}

/** Nummern der gesetzten Bits, aufsteigend. */
export function activeBits(value: number): number[] {
  if (!Number.isInteger(value) || value < 0 || value > WORD_MAX)
    throw new Error('Statuswort muss zwischen 0 und 65535 liegen.');
  const bits: number[] = [];
  for (let i = 0; i < WORD_BITS; i++) if (value & (1 << i)) bits.push(i);
  return bits;
}

export function wordFromBits(bits: readonly number[]): number {
  let v = 0;
  for (const b of bits) {
    if (!Number.isInteger(b) || b < 0 || b >= WORD_BITS)
      throw new Error('Bit-Nummer muss zwischen 0 und 15 liegen.');
    v |= 1 << b;
  }
  return v;
}

export function toggleBit(value: number, bit: number): number {
  if (!Number.isInteger(bit) || bit < 0 || bit >= WORD_BITS)
    throw new Error('Bit-Nummer muss zwischen 0 und 15 liegen.');
  return (value ^ (1 << bit)) & WORD_MAX;
}
