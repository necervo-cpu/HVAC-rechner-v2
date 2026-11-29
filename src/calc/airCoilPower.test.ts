import { describe, expect, it } from 'vitest';
import { coilOutlet, coilPower } from './airCoilPower';

describe('airCoilPower', () => {
  it('1000 m³/h, 0 → 20 °C → 6,80 kW, Heizen', () => {
    const r = coilPower(1000, 0, 20);
    expect(r.powerKw).toBeCloseTo(6.8, 9);
    expect(r.direction).toBe('heating');
  });
  it('Kühlen 28 → 14 °C bei 2000 m³/h → 9,52 kW', () => {
    const r = coilPower(2000, 28, 14);
    expect(r.powerKw).toBeCloseTo(9.52, 9);
    expect(r.direction).toBe('cooling');
  });
  it('Austrittstemperatur: 6,8 kW heizen bei 1000 m³/h ab 0 °C → 20 °C', () => {
    expect(coilOutlet(1000, 0, 6.8, 'heating').outletTempC).toBeCloseTo(20, 9);
  });
  it('Austrittstemperatur kühlen: 5 kW, 1000 m³/h ab 26 °C → 11,3 °C', () => {
    expect(coilOutlet(1000, 26, 5, 'cooling').outletTempC).toBeCloseTo(11.29, 2);
  });
  it('ungültige Eingaben (inkl. <= −273,15 °C) werfen Fehler', () => {
    expect(() => coilPower(0, 0, 20)).toThrow();
    expect(() => coilPower(1000, 10, 10)).toThrow();
    expect(() => coilPower(1000, -280, 20)).toThrow();
    expect(() => coilOutlet(1000, 0, 0, 'heating')).toThrow();
    expect(() => coilOutlet(-1, 0, 5, 'heating')).toThrow();
    expect(() => coilOutlet(100, 0, 50, 'cooling')).toThrow();
  });
});
