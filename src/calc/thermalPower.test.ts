import { describe, expect, it } from 'vitest';
import { MEDIA, calculateThermalPower, flowFromLph, flowToLph } from './thermalPower';

describe('calculateThermalPower: Referenzwerte', () => {
  it('Wasser, 1000 l/h, 10 K → Q ≈ 11,63 kW', () => {
    const r = calculateThermalPower({ mode: 'power', medium: 'water', flowLph: 1000, deltaTK: 10 });
    expect(r.powerKw).toBeCloseTo(11.63, 2);
    expect(r.deltaTK).toBe(10);
  });

  it('Wasser, 10 kW, 5 K → V̇ ≈ 1720,0 l/h (28,67 l/min, 1,72 m³/h)', () => {
    const r = calculateThermalPower({ mode: 'flow', medium: 'water', powerKw: 10, deltaTK: 5 });
    expect(r.flowLph).toBeCloseTo(1720.0, 1);
    expect(r.flowLpm).toBeCloseTo(28.67, 2);
    expect(r.flowM3h).toBeCloseTo(1.72, 2);
  });

  it('Wasser, 15 kW, 1500 l/h → ΔT ≈ 8,60 K', () => {
    const r = calculateThermalPower({
      mode: 'deltaT',
      medium: 'water',
      powerKw: 15,
      flowLph: 1500,
    });
    expect(r.deltaTK).toBeCloseTo(8.6, 2);
  });

  it('Propylenglykol 30 %, 10 kW, 5 K → V̇ ≈ 1815,7 l/h', () => {
    const r = calculateThermalPower({ mode: 'flow', medium: 'pg_30', powerKw: 10, deltaTK: 5 });
    expect(r.flowLph).toBeCloseTo(1815.7, 0);
  });
});

describe('calculateThermalPower: Zusatzwerte', () => {
  it('liefert Massenstrom und spezifischen Faktor', () => {
    const r = calculateThermalPower({ mode: 'power', medium: 'pg_30', flowLph: 1000, deltaTK: 5 });
    expect(r.massFlowKgH).toBeCloseTo(1030, 6);
    expect(r.specificFactorKwhM3K).toBeCloseTo(1.1014, 3);
  });

  it('Wasser: spezifischer Faktor ≈ 1,163 kWh/(m³·K)', () => {
    const r = calculateThermalPower({ mode: 'power', medium: 'water', flowLph: 1000, deltaTK: 10 });
    expect(r.specificFactorKwhM3K).toBeCloseTo(1.1628, 4);
    expect(r.massFlowKgH).toBe(1000);
  });

  it('Glykol braucht bei gleicher Leistung und Spreizung mehr Volumenstrom als Wasser', () => {
    const water = calculateThermalPower({ mode: 'flow', medium: 'water', powerKw: 10, deltaTK: 5 });
    for (const medium of ['eg_25', 'eg_35', 'pg_30', 'pg_40'] as const) {
      const r = calculateThermalPower({ mode: 'flow', medium, powerKw: 10, deltaTK: 5 });
      expect(r.flowLph).toBeGreaterThan(water.flowLph);
    }
  });

  it('Rückrechnung ist konsistent (Q → V̇ → Q) für alle Medien', () => {
    for (const medium of Object.keys(MEDIA) as (keyof typeof MEDIA)[]) {
      const flow = calculateThermalPower({ mode: 'flow', medium, powerKw: 12.5, deltaTK: 7 });
      const back = calculateThermalPower({
        mode: 'power',
        medium,
        flowLph: flow.flowLph,
        deltaTK: 7,
      });
      expect(back.powerKw).toBeCloseTo(12.5, 9);
    }
  });
});

describe('Einheiten-Umrechnung Volumenstrom', () => {
  it('rechnet l/h ↔ l/min ↔ m³/h', () => {
    expect(flowToLph(1, 'lpm')).toBe(60);
    expect(flowToLph(1.72, 'm3h')).toBeCloseTo(1720, 6);
    expect(flowToLph(1500, 'lph')).toBe(1500);
    expect(flowFromLph(1800, 'lpm')).toBe(30);
    expect(flowFromLph(1800, 'm3h')).toBeCloseTo(1.8, 10);
  });

  it('Hin- und Rückrechnung ergibt den Ausgangswert', () => {
    for (const unit of ['lph', 'lpm', 'm3h'] as const) {
      expect(flowFromLph(flowToLph(3.7, unit), unit)).toBeCloseTo(3.7, 10);
    }
  });
});

describe('Ungültige Eingaben', () => {
  it('lehnt Werte ≤ 0 ab', () => {
    expect(() =>
      calculateThermalPower({ mode: 'power', medium: 'water', flowLph: 0, deltaTK: 5 })
    ).toThrow(/Volumenstrom/);
    expect(() =>
      calculateThermalPower({ mode: 'power', medium: 'water', flowLph: 1000, deltaTK: -5 })
    ).toThrow(/Spreizung/);
    expect(() =>
      calculateThermalPower({ mode: 'flow', medium: 'water', powerKw: 0, deltaTK: 5 })
    ).toThrow(/Leistung/);
    expect(() =>
      calculateThermalPower({ mode: 'flow', medium: 'water', powerKw: 10, deltaTK: 0 })
    ).toThrow(/Spreizung/);
    expect(() =>
      calculateThermalPower({ mode: 'deltaT', medium: 'water', powerKw: -1, flowLph: 1000 })
    ).toThrow(/Leistung/);
    expect(() =>
      calculateThermalPower({ mode: 'deltaT', medium: 'water', powerKw: 10, flowLph: 0 })
    ).toThrow(/Volumenstrom/);
  });

  it('lehnt fehlende und nicht endliche Werte ab', () => {
    expect(() => calculateThermalPower({ mode: 'power', medium: 'water', deltaTK: 5 })).toThrow();
    expect(() =>
      calculateThermalPower({ mode: 'flow', medium: 'water', powerKw: NaN, deltaTK: 5 })
    ).toThrow();
    expect(() =>
      calculateThermalPower({ mode: 'deltaT', medium: 'water', powerKw: Infinity, flowLph: 1000 })
    ).toThrow();
  });
});
