/** Zahl mit deutschem Komma und fester Nachkommastellenzahl. */
export function formatDe(value: number, digits: number): string {
  if (!Number.isFinite(value)) return '—';
  return value.toFixed(digits).replace('.', ',');
}

/** Wie `formatDe`, aber ohne überflüssige Nachkommastellen (2,50 → "2,5"). */
export function formatDeTrim(value: number, maxDigits = 2): string {
  if (!Number.isFinite(value)) return '—';
  return String(Number(value.toFixed(maxDigits))).replace('.', ',');
}

/** Zahl mit `sig` gültigen Stellen, ohne überflüssige Nullen, mit deutschem Komma (Tausender ohne Trenner). */
export function formatDeSig(value: number, sig = 4): string {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  return String(Number(value.toPrecision(sig))).replace('.', ',');
}
