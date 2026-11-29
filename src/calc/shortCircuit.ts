/** Schleifenimpedanz und Kurzschlussstrom (VDE 0100-600). Reine Rechenlogik. */

export type BreakerCharacteristic = 'B' | 'C' | 'D';
export type ShortCircuitStatus = 'ok' | 'critical';

export const TRIP_FACTORS: Record<BreakerCharacteristic, number> = { B: 5, C: 10, D: 20 };
export const BREAKER_CURRENTS_A = [6, 10, 13, 16, 20, 25, 32, 40, 50, 63] as const;
/** Faktor für die Messunsicherheit nach VDE 0100-600 */
export const SAFETY_FACTOR = 2 / 3;

export interface ShortCircuitInput {
  loopImpedanceOhm: number;
  voltageV: number;
  characteristic: BreakerCharacteristic;
  ratedCurrentA: number;
  useSafetyFactor: boolean;
}

export interface ShortCircuitResult {
  shortCircuitCurrentA: number;
  tripCurrentA: number;
  maxImpedanceOhm: number;
  status: ShortCircuitStatus;
}

export function calculateShortCircuit(input: ShortCircuitInput): ShortCircuitResult {
  const {
    loopImpedanceOhm: zs,
    voltageV: u0,
    characteristic,
    ratedCurrentA: inA,
    useSafetyFactor,
  } = input;
  if (!Number.isFinite(zs) || zs <= 0)
    throw new Error('Schleifenimpedanz muss größer als 0 Ω sein.');
  if (!Number.isFinite(u0) || u0 <= 0) throw new Error('Spannung muss größer als 0 V sein.');
  if (!(characteristic in TRIP_FACTORS)) throw new Error('Unbekannte Charakteristik.');
  if (!Number.isFinite(inA) || inA <= 0) throw new Error('Nennstrom muss größer als 0 A sein.');

  const ia = TRIP_FACTORS[characteristic] * inA;
  const maxImpedanceOhm = (useSafetyFactor ? SAFETY_FACTOR : 1) * (u0 / ia);
  return {
    shortCircuitCurrentA: u0 / zs,
    tripCurrentA: ia,
    maxImpedanceOhm,
    status: zs <= maxImpedanceOhm + 1e-12 ? 'ok' : 'critical',
  };
}
