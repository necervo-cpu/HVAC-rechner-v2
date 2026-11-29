import { describe, expect, it } from 'vitest';
import { checkRs485Bus, maxLengthM } from './rs485Bus';

describe('checkRs485Bus', () => {
  it('19200 Baud, 200 m, 16 Teilnehmer (1 UL) → 50 %, ok', () => {
    const r = checkRs485Bus(19200, 200, 16, '1');
    expect(r.utilizationPercent).toBeCloseTo(50, 9);
    expect(r.status).toBe('ok');
    expect(r.maxLengthM).toBe(1200);
  });
  it('40 Teilnehmer (1 UL) → critical', () => {
    const r = checkRs485Bus(19200, 200, 40, '1');
    expect(r.status).toBe('critical');
    expect(r.issues[0]).toContain('32');
  });
  it('1/4 UL erlaubt 128 Teilnehmer', () => {
    expect(checkRs485Bus(19200, 200, 110, '1/4').status).toBe('warn');
    expect(checkRs485Bus(19200, 200, 129, '1/4').status).toBe('critical');
  });
  it('maximale Länge je Baudrate: 1200 / 600 / 300 m', () => {
    expect(maxLengthM(9600)).toBe(1200);
    expect(maxLengthM(19200)).toBe(1200);
    expect(maxLengthM(38400)).toBe(600);
    expect(maxLengthM(115200)).toBe(300);
  });
  it('zu lang bei 115200 Baud: 400 m → critical; 270 m → warn', () => {
    expect(checkRs485Bus(115200, 400, 4, '1').status).toBe('critical');
    expect(checkRs485Bus(115200, 270, 4, '1').status).toBe('warn');
  });
  it('1/8 UL über 248 Geräte ergänzt Modbus-RTU-Adresshinweis', () => {
    const r = checkRs485Bus(19200, 100, 250, '1/8');
    expect(r.status).toBe('warn');
    expect(r.issues.some((i) => i.includes('Modbus RTU'))).toBe(true);
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => checkRs485Bus(1234, 100, 4, '1')).toThrow();
    expect(() => checkRs485Bus(9600, 0, 4, '1')).toThrow();
    expect(() => checkRs485Bus(9600, 100, 0, '1')).toThrow();
    expect(() => checkRs485Bus(9600, 100, 2.5, '1')).toThrow();
    expect(() => checkRs485Bus(9600, 100, 4, 'x' as never)).toThrow();
  });
});
