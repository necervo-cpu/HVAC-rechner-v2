import { describe, expect, it } from 'vitest';
import { formatHoursMinutes, splitHoursMinutes } from './duration';

describe('duration', () => {
  it('2,4 h → 2 h 24 min', () => expect(formatHoursMinutes(2.4)).toBe('2 h 24 min'));
  it('0,5 h → 30 min', () => expect(formatHoursMinutes(0.5)).toBe('30 min'));
  it('Minuten werden zweistellig: 1 h 05 min', () =>
    expect(formatHoursMinutes(1 + 5 / 60)).toBe('1 h 05 min'));
  it('Rundung 59,6 min → 1 h 00 min', () =>
    expect(splitHoursMinutes(59.6 / 60)).toEqual({ hours: 1, minutes: 0 }));
  it('negative Dauer wirft Fehler', () => expect(() => splitHoursMinutes(-1)).toThrow());
  it('Extremwert-Überlauf wirft Fehler statt NaN', () =>
    expect(() => splitHoursMinutes(1e308)).toThrow());
});
