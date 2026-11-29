/** Normsignal-Umrechner (0-10 V, 2-10 V, 0-20 mA, 4-20 mA). Reine Rechenlogik. */

export type SignalType = '0-10V' | '2-10V' | '0-20mA' | '4-20mA';
export type AnalogMode = 'signalToValue' | 'valueToSignal';
export type SignalStatus = 'ok' | 'warn' | 'critical';

export interface SignalDefinition {
  label: string;
  unit: 'V' | 'mA';
  min: number;
  max: number;
  /** Unterhalb dieses Signals gilt Drahtbruch (nur Live-Zero-Signale) */
  faultBelow: number | null;
}

export const SIGNAL_DEFINITIONS: Record<SignalType, SignalDefinition> = {
  '0-10V': { label: '0–10 V', unit: 'V', min: 0, max: 10, faultBelow: null },
  '2-10V': { label: '2–10 V', unit: 'V', min: 2, max: 10, faultBelow: 1.8 },
  '0-20mA': { label: '0–20 mA', unit: 'mA', min: 0, max: 20, faultBelow: null },
  '4-20mA': { label: '4–20 mA', unit: 'mA', min: 4, max: 20, faultBelow: 3.8 },
};

export const SIGNAL_TYPES = Object.keys(SIGNAL_DEFINITIONS) as SignalType[];

export interface AnalogInput {
  signalType: SignalType;
  mode: AnalogMode;
  minVal: number;
  maxVal: number;
  /** Gemessenes Signal (Modus `signalToValue`) */
  signal?: number;
  /** Soll-Messwert (Modus `valueToSignal`) */
  value?: number;
}

export interface AnalogResult {
  signalType: SignalType;
  signal: number;
  value: number;
  percent: number;
  status: SignalStatus;
  message: string | null;
}

export function calculateAnalogSignal(input: AnalogInput): AnalogResult {
  const def = SIGNAL_DEFINITIONS[input.signalType];
  if (!def) throw new Error('Unbekannter Signaltyp.');
  const { minVal, maxVal } = input;
  if (!Number.isFinite(minVal) || !Number.isFinite(maxVal))
    throw new Error('Messbereich ungültig.');
  if (maxVal === minVal) throw new Error('Messbereich: Ende muss sich vom Anfang unterscheiden.');

  const span = def.max - def.min;
  let signal: number;
  let value: number;
  let percent: number;

  if (input.mode === 'signalToValue') {
    if (input.signal === undefined || !Number.isFinite(input.signal))
      throw new Error('Signal ungültig.');
    signal = input.signal;
    percent = ((signal - def.min) / span) * 100;
    value = minVal + (percent / 100) * (maxVal - minVal);
  } else {
    if (input.value === undefined || !Number.isFinite(input.value))
      throw new Error('Messwert ungültig.');
    value = input.value;
    percent = ((value - minVal) / (maxVal - minVal)) * 100;
    signal = def.min + (percent / 100) * span;
  }

  let status: SignalStatus = 'ok';
  let message: string | null = null;
  if (input.mode === 'signalToValue' && def.faultBelow !== null && signal < def.faultBelow) {
    status = 'critical';
    message = 'Drahtbruch / Fühlerfehler';
  } else if (percent < -1e-9 || percent > 100 + 1e-9) {
    status = 'warn';
    message = percent < 0 ? 'Unterhalb des Messbereichs' : 'Oberhalb des Messbereichs';
  }

  return { signalType: input.signalType, signal, value, percent, status, message };
}
