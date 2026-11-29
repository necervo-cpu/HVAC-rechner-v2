import { parseDecimalInput } from './numberFormat';

/** Grenzen für ein Zahlenfeld (alle optional, gt/lt schließen den Wert aus). */
export interface FieldRule {
  gt?: number;
  ge?: number;
  lt?: number;
  le?: number;
}

export interface ParsedField {
  value: number | null;
  error?: string;
}

/** Liest ein Textfeld und prüft es gegen `rule`. Der Fehlertext erscheint direkt am Feld. */
export function parseField(raw: string, rule: FieldRule, message: string): ParsedField {
  const value = parseDecimalInput(raw);
  if (value === null) return { value: null, error: message };
  if (rule.gt !== undefined && !(value > rule.gt)) return { value: null, error: message };
  if (rule.ge !== undefined && !(value >= rule.ge)) return { value: null, error: message };
  if (rule.lt !== undefined && !(value < rule.lt)) return { value: null, error: message };
  if (rule.le !== undefined && !(value <= rule.le)) return { value: null, error: message };
  return { value };
}

export function fieldErrors(fields: Record<string, ParsedField>): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const [key, f] of Object.entries(fields)) if (f.error) errors[key] = f.error;
  return errors;
}

export interface CalcOutcome<T> {
  result: T | null;
  /** Fehler der Rechenfunktion (nicht der Felder) */
  error: string | null;
  errors: Record<string, string>;
}

/** Führt `fn` nur aus, wenn alle Felder gültig sind, und fängt Rechenfehler ab. */
export function runCalc<T>(fields: Record<string, ParsedField>, fn: () => T): CalcOutcome<T> {
  const errors = fieldErrors(fields);
  if (Object.keys(errors).length > 0) return { result: null, error: null, errors };
  try {
    return { result: fn(), error: null, errors: {} };
  } catch (e) {
    return {
      result: null,
      error: e instanceof Error ? e.message : 'Berechnungsfehler',
      errors: {},
    };
  }
}
