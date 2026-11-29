/** Widerstände in Reihe oder parallel. Reine Rechenlogik. */

export type NetworkMode = 'series' | 'parallel';

/** `null` = Feld leer gelassen. */
export function calculateResistorNetwork(
  mode: NetworkMode,
  values: readonly (number | null)[]
): number {
  const used = values.filter((v): v is number => v !== null);
  if (used.length < 2) throw new Error('Mindestens zwei Widerstände eingeben.');
  if (used.length > 4) throw new Error('Höchstens vier Widerstände.');
  if (used.some((v) => !Number.isFinite(v) || v <= 0))
    throw new Error('Alle Widerstände müssen größer als 0 Ω sein.');
  if (mode === 'series') return used.reduce((a, b) => a + b, 0);
  return 1 / used.reduce((a, b) => a + 1 / b, 0);
}
