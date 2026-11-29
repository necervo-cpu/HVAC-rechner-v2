import { describe, expect, it } from 'vitest';
import { calculateAnalogSignal } from './analogSignal';

const bar = { minVal: 0, maxVal: 10 };

describe('calculateAnalogSignal', () => {
  it('4–20 mA, 0–10 bar, 12 mA → 5,0 bar, 50 %, ok', () => {
    const r = calculateAnalogSignal({
      signalType: '4-20mA',
      mode: 'signalToValue',
      ...bar,
      signal: 12,
    });
    expect(r.value).toBeCloseTo(5, 9);
    expect(r.percent).toBeCloseTo(50, 9);
    expect(r.status).toBe('ok');
  });

  it('4–20 mA, 2,5 mA → critical (Drahtbruch)', () => {
    const r = calculateAnalogSignal({
      signalType: '4-20mA',
      mode: 'signalToValue',
      ...bar,
      signal: 2.5,
    });
    expect(r.status).toBe('critical');
    expect(r.message).toBe('Drahtbruch / Fühlerfehler');
  });

  it('2–10 V unter 1,8 V → critical, 1,9 V → warn (unter Messbereich)', () => {
    expect(
      calculateAnalogSignal({ signalType: '2-10V', mode: 'signalToValue', ...bar, signal: 1.5 })
        .status
    ).toBe('critical');
    expect(
      calculateAnalogSignal({ signalType: '2-10V', mode: 'signalToValue', ...bar, signal: 1.9 })
        .status
    ).toBe('warn');
  });

  it('0–10 V, −20…60 °C, 5 V → 20 °C', () => {
    const r = calculateAnalogSignal({
      signalType: '0-10V',
      mode: 'signalToValue',
      minVal: -20,
      maxVal: 60,
      signal: 5,
    });
    expect(r.value).toBeCloseTo(20, 9);
  });

  it('Rückrichtung: 0–10 bar, 7,5 bar, 4–20 mA → 16 mA, 75 %', () => {
    const r = calculateAnalogSignal({
      signalType: '4-20mA',
      mode: 'valueToSignal',
      ...bar,
      value: 7.5,
    });
    expect(r.signal).toBeCloseTo(16, 9);
    expect(r.percent).toBeCloseTo(75, 9);
    expect(r.status).toBe('ok');
  });

  it('Messwert außerhalb des Bereichs → warn', () => {
    const r = calculateAnalogSignal({
      signalType: '0-20mA',
      mode: 'valueToSignal',
      ...bar,
      value: 12,
    });
    expect(r.status).toBe('warn');
  });

  it('Messbereich mit gleichem Anfang und Ende wirft Fehler', () => {
    expect(() =>
      calculateAnalogSignal({
        signalType: '0-10V',
        mode: 'signalToValue',
        minVal: 5,
        maxVal: 5,
        signal: 1,
      })
    ).toThrow();
  });
});
