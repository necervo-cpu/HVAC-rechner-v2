/** Leistung & Strom (1~ 230 V, 3~ 400 V). Reine Rechenlogik. */

export type PowerPhase = '1ph' | '3ph';
export type PowerCurrentMode = 'current' | 'power';

/**
 * Standard-Leitungsschutzschalter in A (unverbindliche Orientierung).
 * 13 A ist bewusst nicht enthalten: kein gängiger Nennstrom im deutschen Markt,
 * und 12,99 A auf 13 A wäre Dauervollast ohne Reserve.
 */
export const STANDARD_BREAKERS_A = [6, 10, 16, 20, 25, 32, 40, 50, 63] as const;

export const PHASE_VOLTAGE: Record<PowerPhase, number> = { '1ph': 230, '3ph': 400 };

export interface PowerCurrentInput {
  mode: PowerCurrentMode;
  phase: PowerPhase;
  cosPhi: number;
  /** Wirkleistung in kW (Modus `current`) */
  powerKw?: number;
  /** Strom in A (Modus `power`) */
  currentA?: number;
  /** Spannung in V, Standard: 230 (1~) bzw. 400 (3~) */
  voltage?: number;
}

export interface PowerCurrentResult {
  mode: PowerCurrentMode;
  phase: PowerPhase;
  voltage: number;
  cosPhi: number;
  powerKw: number;
  currentA: number;
  apparentKva: number;
  /** Nächstgrößerer Standard-LS, `null` über 63 A */
  breakerA: number | null;
}

export function nextBreaker(currentA: number): number | null {
  return STANDARD_BREAKERS_A.find((b) => b >= currentA - 1e-9) ?? null;
}

export function calculatePowerCurrent(input: PowerCurrentInput): PowerCurrentResult {
  const { mode, phase, cosPhi } = input;
  const voltage = input.voltage ?? PHASE_VOLTAGE[phase];
  if (!Number.isFinite(voltage) || voltage <= 0)
    throw new Error('Spannung muss größer als 0 V sein.');
  if (!Number.isFinite(cosPhi) || cosPhi <= 0 || cosPhi > 1) {
    throw new Error('cos φ muss zwischen 0 (exklusive) und 1 liegen.');
  }
  const k = phase === '3ph' ? Math.sqrt(3) : 1;

  let powerKw: number;
  let currentA: number;
  if (mode === 'current') {
    const p = input.powerKw;
    if (p === undefined || !Number.isFinite(p) || p <= 0)
      throw new Error('Leistung muss größer als 0 kW sein.');
    powerKw = p;
    currentA = (p * 1000) / (k * voltage * cosPhi);
  } else {
    const i = input.currentA;
    if (i === undefined || !Number.isFinite(i) || i <= 0)
      throw new Error('Strom muss größer als 0 A sein.');
    currentA = i;
    powerKw = (k * voltage * i * cosPhi) / 1000;
  }

  return {
    mode,
    phase,
    voltage,
    cosPhi,
    powerKw,
    currentA,
    apparentKva: (k * voltage * currentA) / 1000,
    breakerA: nextBreaker(currentA),
  };
}
