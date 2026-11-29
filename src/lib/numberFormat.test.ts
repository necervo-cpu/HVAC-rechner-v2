import { describe, expect, it } from 'vitest';
import { parseDecimalInput, sanitizeDecimalText } from './numberFormat';

describe('parseDecimalInput', () => {
  it('akzeptiert Komma und Punkt als Dezimaltrennzeichen', () => {
    expect(parseDecimalInput('1,5')).toBe(1.5);
    expect(parseDecimalInput('1.5')).toBe(1.5);
    expect(parseDecimalInput('  230,45  ')).toBe(230.45);
    expect(parseDecimalInput('-12,5')).toBe(-12.5);
  });

  it('gibt null bei leeren oder unvollständigen Eingaben zurück', () => {
    expect(parseDecimalInput('')).toBeNull();
    expect(parseDecimalInput('   ')).toBeNull();
    expect(parseDecimalInput('-')).toBeNull();
    expect(parseDecimalInput('.')).toBeNull();
    expect(parseDecimalInput(',')).toBeNull();
    expect(parseDecimalInput('1.2.3')).toBeNull();
  });
});

describe('sanitizeDecimalText', () => {
  it('entfernt ungültige Zeichen und berücksichtigt allowNegative', () => {
    expect(sanitizeDecimalText('12,5A')).toBe('12,5');
    expect(sanitizeDecimalText('-10,5', false)).toBe('10,5');
    expect(sanitizeDecimalText('-10,5', true)).toBe('-10,5');
    expect(sanitizeDecimalText('-12-3-', true)).toBe('-123');
    expect(sanitizeDecimalText('12-3', true)).toBe('123');
  });
});
