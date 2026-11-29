/** P-Anteil eines Reglers mit Proportionalband. Reine Rechenlogik. */

export type ActingDirection = 'heating' | 'cooling';

export interface PidStepInput {
  setpoint: number;
  actual: number;
  /** Proportionalband Xp (Einheit der Regelgröße), Kp = 100 / Xp */
  xp: number;
  direction: ActingDirection;
  /** Grundstellgrad in % */
  baseOutputPercent?: number;
}

export interface PidStepResult {
  deviation: number;
  kp: number;
  /** Stellgrad 0–100 % */
  outputPercent: number;
  /** Vor der Begrenzung */
  rawPercent: number;
  limited: boolean;
  volts: number;
  milliamps: number;
}

export function calculatePidStep(input: PidStepInput): PidStepResult {
  const { setpoint, actual, xp, direction } = input;
  const base = input.baseOutputPercent ?? 0;
  if (![setpoint, actual, base].every(Number.isFinite)) throw new Error('Eingaben ungültig.');
  if (!Number.isFinite(xp) || xp <= 0) throw new Error('Proportionalband muss größer als 0 sein.');
  if (base < 0 || base > 100) throw new Error('Grundstellgrad muss zwischen 0 und 100 % liegen.');
  if (direction !== 'heating' && direction !== 'cooling') throw new Error('Unbekannter Wirksinn.');

  const deviation = direction === 'heating' ? setpoint - actual : actual - setpoint;
  const kp = 100 / xp;
  const rawPercent = base + kp * deviation;
  const outputPercent = Math.min(100, Math.max(0, rawPercent));
  return {
    deviation,
    kp,
    outputPercent,
    rawPercent,
    limited: outputPercent !== rawPercent,
    volts: (outputPercent / 100) * 10,
    milliamps: 4 + (outputPercent / 100) * 16,
  };
}
