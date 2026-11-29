import { describe, expect, it } from 'vitest';
import { checkDefrost } from './defrostCheck';

describe('checkDefrost', () => {
  it('TA 2 °C, rF 90 %, t0 −4 °C → critical', () => {
    expect(checkDefrost(2, 90, -4).status).toBe('critical');
  });
  it('TA 12 °C, rF 50 %, t0 6 °C → ok', () => {
    expect(checkDefrost(12, 50, 6).status).toBe('ok');
  });
  it('Standard-t0 = TA − 6 K', () => {
    expect(checkDefrost(2, 90).evaporationC).toBe(-4);
  });
  it('kalt und trocken, t0 unter Reifpunkt und 0 °C → warn', () => {
    // −10 °C, 70 %: Reifpunkt ≈ −13,1 °C; t0 = −17 °C liegt darunter
    const r = checkDefrost(-10, 70, -17);
    expect(r.status).toBe('warn');
  });
  it('kalt, t0 über dem Reifpunkt → ok', () => {
    expect(checkDefrost(-10, 70, -12).status).toBe('ok');
  });
  it('−5 °C, 85 %, t0 = −6,5 °C liegt unter Reifpunkt (−6,33 °C) → warn', () => {
    expect(checkDefrost(-5, 85, -6.5).status).toBe('warn');
  });
  it('t0 ≥ 0 °C bei +4 °C / 85 % → keine Vereisung (ok)', () => {
    expect(checkDefrost(4, 85, 1).status).toBe('ok');
    expect(checkDefrost(5, 85, 3).status).toBe('ok');
  });
  it('Randbereich: −2 und +5 °C kritisch bei > 80 % nur wenn t0 < 0 und < Reifpunkt', () => {
    expect(checkDefrost(-2, 85, -8).status).toBe('critical');
    expect(checkDefrost(5, 85, -1).status).toBe('critical');
    expect(checkDefrost(5, 80, 5).status).toBe('ok');
    expect(checkDefrost(6, 90, 0).status).toBe('ok');
  });
  it('ungültige Eingaben (inkl. t0 > TA) werfen Fehler', () => {
    expect(() => checkDefrost(NaN, 50)).toThrow();
    expect(() => checkDefrost(2, 0)).toThrow();
    expect(() => checkDefrost(2, 50, NaN)).toThrow();
    expect(() => checkDefrost(2, 85, 5)).toThrow();
  });
});
