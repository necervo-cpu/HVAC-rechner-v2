import { describe, expect, it } from 'vitest';
import { calculateNpsh, vaporPressureBar } from './npshCheck';

describe('vaporPressureBar', () => {
  it('liefert bekannte Dampfdrücke von Wasser', () => {
    expect(vaporPressureBar(90)).toBeCloseTo(0.7, 1);
    expect(vaporPressureBar(100)).toBeCloseTo(1.013, 2);
    expect(vaporPressureBar(20)).toBeCloseTo(0.0234, 3);
    expect(vaporPressureBar(110)).toBeCloseTo(1.434, 2);
  });
  it('weist Temperaturen außerhalb von 10 bis 110 °C ab', () => {
    expect(() => vaporPressureBar(5)).toThrow();
    expect(() => vaporPressureBar(120)).toThrow();
  });
});

describe('calculateNpsh', () => {
  it('90 °C, 0 bar ü, Hz 0, Hv 0,5 m, NPSH erf. 2,0 m → ca. 2,80 m (ok)', () => {
    const r = calculateNpsh({ inletBarG: 0, tempC: 90, heightM: 0, lossM: 0.5, npshReqM: 2 });
    expect(r.npshAvailM).toBeCloseTo(2.8, 1);
    expect(r.status).toBe('ok');
  });
  it('Ampel: Warnung zwischen erf. und erf. + 0,5 m, kritisch darunter', () => {
    const base = { inletBarG: 0, tempC: 90, heightM: 0, lossM: 0.5 };
    expect(calculateNpsh({ ...base, npshReqM: 2.5 }).status).toBe('warn');
    expect(calculateNpsh({ ...base, npshReqM: 3 }).status).toBe('critical');
  });
  it('Mindest-Vordruck erreicht genau NPSH erf. + 0,5 m', () => {
    const base = { tempC: 90, heightM: 1, lossM: 0.5, npshReqM: 2 };
    const r = calculateNpsh({ ...base, inletBarG: 0 });
    const again = calculateNpsh({ ...base, inletBarG: r.minInletBarG });
    expect(again.npshAvailM).toBeCloseTo(2.5, 6);
  });
  it('Saugbetrieb (negative Höhe) senkt den NPSH', () => {
    const a = calculateNpsh({ inletBarG: 0, tempC: 20, heightM: 0, lossM: 0, npshReqM: 2 });
    const b = calculateNpsh({ inletBarG: 0, tempC: 20, heightM: -3, lossM: 0, npshReqM: 2 });
    expect(a.npshAvailM - b.npshAvailM).toBeCloseTo(3, 6);
  });
  it('lehnt Zulaufdruck unter −1,013 bar ü ab und begrenzt minInletBarG auf >= Dampfdruck', () => {
    expect(() =>
      calculateNpsh({ inletBarG: -2, tempC: 20, heightM: 0, lossM: 0, npshReqM: 1.5 })
    ).toThrow();
    const r = calculateNpsh({ inletBarG: 0, tempC: 20, heightM: 5, lossM: 0.5, npshReqM: 1.5 });
    expect(r.minInletBarG).toBeCloseTo(r.vaporBar - 1.013, 6);
    expect(r.minInletBarG).toBeGreaterThan(-1.013);
  });
});
