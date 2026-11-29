/**
 * Parst eine Benutzereingabe mit Komma oder Punkt als Dezimaltrennzeichen.
 * Gibt `null` zurück, wenn das Feld leer ist oder keine gültige Zahl darstellt.
 */
export function parseDecimalInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '' || trimmed === '-' || trimmed === '+' || trimmed === '.' || trimmed === ',') {
    return null;
  }
  const normalized = trimmed.replace(',', '.');
  if (!/^[+-]?\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Filtert rohe Eingaben so, dass nur Ziffern, ein Dezimaltrennzeichen (Komma/Punkt)
 * und optional ein führendes Minuszeichen erlaubt sind.
 */
export function sanitizeDecimalText(raw: string, allowNegative = false): string {
  const pattern = allowNegative ? /[^0-9.,-]/g : /[^0-9.,]/g;
  const cleaned = raw.replace(pattern, '');
  if (!allowNegative) return cleaned;
  const hasLeadingMinus = cleaned.startsWith('-');
  const withoutMinus = cleaned.replace(/-/g, '');
  return hasLeadingMinus ? `-${withoutMinus}` : withoutMinus;
}
