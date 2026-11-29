import { describe, expect, it } from 'vitest';
import { fieldErrors, parseField, runCalc } from './fieldParse';

describe('parseField', () => {
  it('akzeptiert Komma und Punkt', () => {
    expect(parseField('2,5', { gt: 0 }, 'x').value).toBe(2.5);
    expect(parseField('2.5', { gt: 0 }, 'x').value).toBe(2.5);
  });
  it('prüft Grenzen und liefert den Fehlertext', () => {
    expect(parseField('0', { gt: 0 }, 'zu klein').error).toBe('zu klein');
    expect(parseField('101', { le: 100 }, 'zu groß').error).toBe('zu groß');
    expect(parseField('100', { le: 100 }, 'zu groß').value).toBe(100);
    expect(parseField('', {}, 'leer').error).toBe('leer');
    expect(parseField('-1', { ge: 0 }, 'neg').error).toBe('neg');
  });
});

describe('runCalc', () => {
  it('rechnet nur bei gültigen Feldern', () => {
    const ok = runCalc({ a: parseField('2', { gt: 0 }, 'a') }, () => 4);
    expect(ok.result).toBe(4);
    const bad = runCalc({ a: parseField('0', { gt: 0 }, 'a') }, () => 4);
    expect(bad.result).toBeNull();
    expect(bad.errors.a).toBe('a');
    expect(fieldErrors({ a: { value: null, error: 'x' } })).toEqual({ a: 'x' });
  });
  it('fängt Fehler der Rechenfunktion ab', () => {
    const r = runCalc({}, () => {
      throw new Error('kaputt');
    });
    expect(r.error).toBe('kaputt');
    expect(r.result).toBeNull();
  });
});
