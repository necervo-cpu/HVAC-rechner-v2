import { parseDecimalInput } from './numberFormat';

/** Liest ein Eingabefeld als Zahl, sonst Fehler mit Standardtext. */
export function req(text: string): number {
  const v = parseDecimalInput(text);
  if (v === null) throw new Error('Bitte alle Felder mit gültigen Zahlen ausfüllen.');
  return v;
}

/** Führt eine Berechnung aus und gibt Ergebnis oder Fehlertext zurück. */
export function safeCalc<T>(fn: () => T): { result: T | null; error: string | null } {
  try {
    return { result: fn(), error: null };
  } catch (e) {
    return { result: null, error: e instanceof Error ? e.message : 'Berechnungsfehler' };
  }
}
