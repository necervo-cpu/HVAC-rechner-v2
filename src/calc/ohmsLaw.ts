/** Ohmsches Gesetz und Leistung: aus zwei bekannten Größen die anderen beiden. */

export type OhmQuantity = 'U' | 'I' | 'R' | 'P';
export type OhmPair = 'UI' | 'UR' | 'UP' | 'IR' | 'IP' | 'RP';

export const OHM_PAIRS: readonly OhmPair[] = ['UI', 'UR', 'UP', 'IR', 'IP', 'RP'];

export interface OhmValues {
  U: number;
  I: number;
  R: number;
  P: number;
}

export function pairQuantities(pair: OhmPair): [OhmQuantity, OhmQuantity] {
  return [pair[0] as OhmQuantity, pair[1] as OhmQuantity];
}

export function calculateOhmsLaw(pair: OhmPair, first: number, second: number): OhmValues {
  if (!OHM_PAIRS.includes(pair)) throw new Error('Unbekannte Größenpaarung.');
  for (const v of [first, second]) {
    if (!Number.isFinite(v) || v <= 0) throw new Error('Alle Werte müssen größer als 0 sein.');
  }
  switch (pair) {
    case 'UI':
      return { U: first, I: second, R: first / second, P: first * second };
    case 'UR':
      return { U: first, R: second, I: first / second, P: (first * first) / second };
    case 'UP':
      return { U: first, P: second, I: second / first, R: (first * first) / second };
    case 'IR':
      return { I: first, R: second, U: first * second, P: first * first * second };
    case 'IP':
      return { I: first, P: second, U: second / first, R: second / (first * first) };
    case 'RP':
      return { R: first, P: second, I: Math.sqrt(second / first), U: Math.sqrt(second * first) };
  }
}
