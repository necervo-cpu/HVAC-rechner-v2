import { describe, expect, it } from 'vitest';
import { calculateDewPoint } from './dewPoint';

describe('calculateDewPoint', () => {
  it('20 °C, 50 % rF → Taupunkt ≈ 9,3 °C, ≈ 8,6 g/m³', () => {
    const r = calculateDewPoint({ tempC: 20, relHumidity: 50 });
    expect(r.dewPointC).toBeCloseTo(9.3, 1);
    expect(r.absHumidityGm3).toBeCloseTo(8.6, 1);
    expect(r.status).toBeNull();
  });
  it('100 % rF → Taupunkt = Lufttemperatur', () => {
    expect(calculateDewPoint({ tempC: 15, relHumidity: 100 }).dewPointC).toBeCloseTo(15, 6);
  });
  it('Ampel: Oberfläche 6 °C → critical, 10 °C → warn, 12 °C → ok', () => {
    expect(calculateDewPoint({ tempC: 20, relHumidity: 50, surfaceTempC: 6 }).status).toBe(
      'critical'
    );
    expect(calculateDewPoint({ tempC: 20, relHumidity: 50, surfaceTempC: 10 }).status).toBe('warn');
    expect(calculateDewPoint({ tempC: 20, relHumidity: 50, surfaceTempC: 12 }).status).toBe('ok');
  });
  it('Sicherheitsabstand ist anpassbar', () => {
    expect(
      calculateDewPoint({ tempC: 20, relHumidity: 50, surfaceTempC: 12, safetyMarginK: 4 }).status
    ).toBe('warn');
  });
  it('Randwert Oberfläche = Taupunkt → critical', () => {
    const dp = calculateDewPoint({ tempC: 20, relHumidity: 50 }).dewPointC;
    expect(calculateDewPoint({ tempC: 20, relHumidity: 50, surfaceTempC: dp }).status).toBe(
      'critical'
    );
  });
  it('unter 0 °C gilt die Frostpunkt-Kurve über Eis und tempC = −45 °C ist erlaubt', () => {
    const subZero = calculateDewPoint({ tempC: -10, relHumidity: 100 });
    expect(subZero.dewPointC).toBeCloseTo(-10, 6);
    expect(subZero.isFrostPoint).toBe(true);
    const minBoundary = calculateDewPoint({ tempC: -45, relHumidity: 80 });
    expect(minBoundary.isFrostPoint).toBe(true);
    expect(minBoundary.dewPointC).toBeLessThan(-45);
    expect(calculateDewPoint({ tempC: 20, relHumidity: 50 }).isFrostPoint).toBe(false);
  });
  it('ungültige Werte werfen Fehler', () => {
    expect(() => calculateDewPoint({ tempC: -46, relHumidity: 50 })).toThrow();
    expect(() => calculateDewPoint({ tempC: 20, relHumidity: 0 })).toThrow();
    expect(() => calculateDewPoint({ tempC: 20, relHumidity: 101 })).toThrow();
    expect(() => calculateDewPoint({ tempC: NaN, relHumidity: 50 })).toThrow();
  });
});
