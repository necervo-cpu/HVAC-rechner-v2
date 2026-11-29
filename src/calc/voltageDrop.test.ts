import { describe, expect, it } from 'vitest';
import {
  AMPACITY_SECTIONS,
  calculateCurrentFromPower,
  calculateVoltageDrop,
  findNextStandardCrossSection,
  getAmpacity,
  type CrossSectionCalculationResult,
  type VoltageDropCalculationResult,
} from './voltageDrop';

describe('voltageDrop Rechenlogik', () => {
  describe('Referenz-Testfälle aus SPEC.md', () => {
    it('1~ AC: 230 V, 16 A, 30 m, 2.5 mm², cosφ = 1.0, Cu → ΔU ≈ 6.86 V (2.98 %)', () => {
      const res = calculateVoltageDrop({
        mode: 'voltageDrop',
        currentType: 'ac1',
        voltage: 230,
        loadType: 'current',
        current: 16,
        length: 30,
        crossSection: 2.5,
        cosPhi: 1.0,
        material: 'copper',
      }) as VoltageDropCalculationResult;

      expect(res.voltageDrop).toBeCloseTo(6.857, 2);
      expect(Number(res.voltageDrop.toFixed(2))).toBe(6.86);
      expect(res.voltageDropPercent).toBeCloseTo(2.98, 2);
      expect(Number(res.voltageDropPercent.toFixed(2))).toBe(2.98);
      expect(res.voltageAtLoad).toBeCloseTo(223.14, 2);
    });

    it('3~ AC: 400 V, 11000 W, cosφ = 0.9, 40 m, max 3 %, Cu → I ≈ 17.64 A, Amin ≈ 1.64 mm², Norm 2.5 mm² (1.96 %)', () => {
      const res = calculateVoltageDrop({
        mode: 'crossSection',
        currentType: 'ac3',
        voltage: 400,
        loadType: 'power',
        power: 11000,
        length: 40,
        maxDropPercent: 3,
        cosPhi: 0.9,
        material: 'copper',
      }) as CrossSectionCalculationResult;

      expect(res.current).toBeCloseTo(17.64, 2);
      expect(Number(res.current.toFixed(2))).toBe(17.64);
      expect(res.exactMinCrossSection).toBeCloseTo(1.64, 2);
      expect(Number(res.exactMinCrossSection.toFixed(2))).toBe(1.64);
      expect(res.standardCrossSection).toBe(2.5);
      expect(res.actualVoltageDropPercent).not.toBeNull();
      expect(res.actualVoltageDropPercent!).toBeCloseTo(1.96, 2);
      expect(Number(res.actualVoltageDropPercent!.toFixed(2))).toBe(1.96);
    });

    it('DC: 24 V, 1.5 A, 25 m, 0.75 mm², Cu → ΔU ≈ 1.79 V (7.44 %)', () => {
      const res = calculateVoltageDrop({
        mode: 'voltageDrop',
        currentType: 'dc',
        voltage: 24,
        loadType: 'current',
        current: 1.5,
        length: 25,
        crossSection: 0.75,
        material: 'copper',
      }) as VoltageDropCalculationResult;

      expect(res.voltageDrop).toBeCloseTo(1.786, 2);
      expect(Number(res.voltageDrop.toFixed(2))).toBe(1.79);
      expect(res.voltageDropPercent).toBeCloseTo(7.44, 2);
      expect(Number(res.voltageDropPercent.toFixed(2))).toBe(7.44);
    });
  });

  describe('Stromarten und Leistungs-Umrechnung', () => {
    it('berechnet Strom aus Leistung für DC, AC1 und AC3 korrekt', () => {
      // DC: P = 240 W, U = 24 V -> I = 10 A
      expect(calculateCurrentFromPower(240, 24, 'dc', 1.0)).toBe(10);

      // AC1: P = 2300 W, U = 230 V, cosφ = 1.0 -> I = 10 A
      expect(calculateCurrentFromPower(2300, 230, 'ac1', 1.0)).toBe(10);

      // AC1 mit cosφ = 0.8 -> I = 2300 / (230 * 0.8) = 12.5 A
      expect(calculateCurrentFromPower(2300, 230, 'ac1', 0.8)).toBe(12.5);

      // AC3: P = 10000 W, U = 400 V, cosφ = 1.0 -> I = 10000 / (sqrt(3) * 400) ≈ 14.43 A
      const iAc3 = calculateCurrentFromPower(10000, 400, 'ac3', 1.0);
      expect(iAc3).toBeCloseTo(14.4338, 3);
    });

    it('unterstützt Aluminium als Leitermaterial mit κ = 35', () => {
      // 1~ AC: 230 V, 10 A, 50 m, 4 mm², cosφ = 1.0
      // Cu: ΔU = (2 * 50 * 10) / (56 * 4) = 1000 / 224 ≈ 4.464 V
      // Al: ΔU = (2 * 50 * 10) / (35 * 4) = 1000 / 140 ≈ 7.143 V
      const resCu = calculateVoltageDrop({
        mode: 'voltageDrop',
        currentType: 'ac1',
        voltage: 230,
        loadType: 'current',
        current: 10,
        length: 50,
        crossSection: 4,
        cosPhi: 1.0,
        material: 'copper',
      }) as VoltageDropCalculationResult;

      const resAl = calculateVoltageDrop({
        mode: 'voltageDrop',
        currentType: 'ac1',
        voltage: 230,
        loadType: 'current',
        current: 10,
        length: 50,
        crossSection: 4,
        cosPhi: 1.0,
        material: 'aluminum',
      }) as VoltageDropCalculationResult;

      expect(resCu.voltageDrop).toBeCloseTo(4.464, 2);
      expect(resAl.voltageDrop).toBeCloseTo(7.143, 2);
      expect(resAl.conductivity).toBe(35);
    });
  });

  describe('Normquerschnitte und Grenzfälle', () => {
    it('wählt den exakten oder nächstgrößeren Normquerschnitt', () => {
      expect(findNextStandardCrossSection(0.3)).toBe(0.5);
      expect(findNextStandardCrossSection(0.5)).toBe(0.5);
      expect(findNextStandardCrossSection(1.64)).toBe(2.5);
      expect(findNextStandardCrossSection(2.5)).toBe(2.5);
      expect(findNextStandardCrossSection(120)).toBe(120);
      expect(findNextStandardCrossSection(121)).toBeNull();
    });

    it('gibt standardCrossSection = null zurück, wenn Amin > 120 mm²', () => {
      const res = calculateVoltageDrop({
        mode: 'crossSection',
        currentType: 'ac3',
        voltage: 400,
        loadType: 'current',
        current: 500,
        length: 500,
        maxDropPercent: 1,
        cosPhi: 0.9,
      }) as CrossSectionCalculationResult;

      expect(res.exactMinCrossSection).toBeGreaterThan(120);
      expect(res.standardCrossSection).toBeNull();
      expect(res.actualVoltageDrop).toBeNull();
    });
  });

  describe('Validierung und Fehlerbehandlung bei ungültigen Eingaben', () => {
    it('wirft Fehler bei Spannung <= 0', () => {
      expect(() =>
        calculateVoltageDrop({
          mode: 'voltageDrop',
          currentType: 'ac1',
          voltage: 0,
          loadType: 'current',
          current: 16,
          length: 30,
          crossSection: 2.5,
        })
      ).toThrow('Spannung muss eine positive Zahl sein.');
    });

    it('wirft Fehler bei Länge <= 0', () => {
      expect(() =>
        calculateVoltageDrop({
          mode: 'voltageDrop',
          currentType: 'ac1',
          voltage: 230,
          loadType: 'current',
          current: 16,
          length: -10,
          crossSection: 2.5,
        })
      ).toThrow('Leitungslänge muss eine positive Zahl sein.');
    });

    it('wirft Fehler bei Strom <= 0', () => {
      expect(() =>
        calculateVoltageDrop({
          mode: 'voltageDrop',
          currentType: 'ac1',
          voltage: 230,
          loadType: 'current',
          current: 0,
          length: 30,
          crossSection: 2.5,
        })
      ).toThrow('Strom muss eine positive Zahl sein.');
    });

    it('wirft Fehler bei Leistung <= 0', () => {
      expect(() =>
        calculateVoltageDrop({
          mode: 'voltageDrop',
          currentType: 'ac1',
          voltage: 230,
          loadType: 'power',
          power: 0,
          length: 30,
          crossSection: 2.5,
        })
      ).toThrow('Leistung muss eine positive Zahl sein.');
    });

    it('wirft Fehler bei Querschnitt <= 0 im mode voltageDrop', () => {
      expect(() =>
        calculateVoltageDrop({
          mode: 'voltageDrop',
          currentType: 'ac1',
          voltage: 230,
          loadType: 'current',
          current: 16,
          length: 30,
          crossSection: 0,
        })
      ).toThrow('Leitungsquerschnitt muss eine positive Zahl sein.');
    });

    it('wirft Fehler bei ungültigem maxDropPercent im mode crossSection', () => {
      expect(() =>
        calculateVoltageDrop({
          mode: 'crossSection',
          currentType: 'ac1',
          voltage: 230,
          loadType: 'current',
          current: 16,
          length: 30,
          maxDropPercent: 0,
        })
      ).toThrow('Maximaler Spannungsfall muss zwischen 0 % und 100 % liegen.');

      expect(() =>
        calculateVoltageDrop({
          mode: 'crossSection',
          currentType: 'ac1',
          voltage: 230,
          loadType: 'current',
          current: 16,
          length: 30,
          maxDropPercent: 120,
        })
      ).toThrow('Maximaler Spannungsfall muss zwischen 0 % und 100 % liegen.');
    });

    it('wirft Fehler bei unzulässigem cos(φ)', () => {
      expect(() =>
        calculateVoltageDrop({
          mode: 'voltageDrop',
          currentType: 'ac1',
          voltage: 230,
          loadType: 'current',
          current: 16,
          length: 30,
          crossSection: 2.5,
          cosPhi: 1.2,
        })
      ).toThrow('cos(φ) muss größer als 0 und maximal 1.0 sein.');

      expect(() =>
        calculateVoltageDrop({
          mode: 'voltageDrop',
          currentType: 'ac1',
          voltage: 230,
          loadType: 'current',
          current: 16,
          length: 30,
          crossSection: 2.5,
          cosPhi: 0,
        })
      ).toThrow('cos(φ) muss größer als 0 und maximal 1.0 sein.');

      expect(() =>
        calculateVoltageDrop({
          mode: 'voltageDrop',
          currentType: 'ac1',
          voltage: 230,
          loadType: 'current',
          current: 16,
          length: 30,
          crossSection: 2.5,
          cosPhi: NaN,
        })
      ).toThrow('cos(φ) muss größer als 0 und maximal 1.0 sein.');

      expect(() => calculateCurrentFromPower(NaN, 230, 'ac1', 0.9)).toThrow();
      expect(() => calculateCurrentFromPower(1000, NaN, 'ac1', 0.9)).toThrow();
      expect(() => calculateCurrentFromPower(1000, 230, 'ac1', NaN)).toThrow();
    });
  });
});

describe('voltageDrop: optionale Kupfer-Leitfähigkeit', () => {
  const base = {
    mode: 'voltageDrop' as const,
    currentType: 'ac1' as const,
    voltage: 230,
    loadType: 'current' as const,
    current: 16,
    length: 30,
    crossSection: 2.5,
    cosPhi: 1.0,
  };

  it('ohne copperKappa gilt weiterhin κ = 56', () => {
    const res = calculateVoltageDrop({
      ...base,
      material: 'copper',
    }) as VoltageDropCalculationResult;
    expect(res.conductivity).toBe(56);
    expect(res.voltageDrop).toBeCloseTo(6.857, 2);
  });

  it('copperKappa = 58 verkleinert den Spannungsfall bei Kupfer', () => {
    const res = calculateVoltageDrop({
      ...base,
      material: 'copper',
      copperKappa: 58,
    }) as VoltageDropCalculationResult;
    expect(res.conductivity).toBe(58);
    expect(res.voltageDrop).toBeCloseTo((2 * 30 * 16) / (58 * 2.5), 6);
  });

  it('copperKappa wirkt auch im Modus Querschnitt ermitteln', () => {
    const res = calculateVoltageDrop({
      mode: 'crossSection',
      currentType: 'ac1',
      voltage: 230,
      loadType: 'current',
      current: 16,
      length: 30,
      cosPhi: 1.0,
      material: 'copper',
      maxDropPercent: 3,
      copperKappa: 50,
    }) as CrossSectionCalculationResult;
    expect(res.conductivity).toBe(50);
    expect(res.exactMinCrossSection).toBeCloseTo((2 * 30 * 16) / (50 * 6.9), 6);
  });

  it('Aluminium bleibt bei κ = 35, auch wenn copperKappa gesetzt ist', () => {
    const res = calculateVoltageDrop({
      ...base,
      material: 'aluminum',
      copperKappa: 58,
    }) as VoltageDropCalculationResult;
    expect(res.conductivity).toBe(35);
  });

  it('lehnt ungültiges copperKappa ab', () => {
    expect(() => calculateVoltageDrop({ ...base, material: 'copper', copperKappa: 0 })).toThrow(
      /κ/
    );
    expect(() => calculateVoltageDrop({ ...base, material: 'copper', copperKappa: -5 })).toThrow(
      /κ/
    );
    expect(() => calculateVoltageDrop({ ...base, material: 'copper', copperKappa: NaN })).toThrow(
      /κ/
    );
  });
});

describe('Strombelastbarkeit nach DIN VDE 0298-4 (Cu, PVC, 30 °C)', () => {
  const base = {
    mode: 'voltageDrop' as const,
    currentType: 'ac3' as const,
    voltage: 400,
    length: 5,
    loadType: 'current' as const,
    current: 57,
    cosPhi: 1,
  };

  it('Tabellenwerte: Stichproben je Verlegeart und Aderzahl', () => {
    expect(getAmpacity('A2', 2, 1.5)).toBe(14);
    expect(getAmpacity('B2', 3, 16)).toBe(62);
    expect(getAmpacity('C', 3, 4)).toBe(32);
    expect(getAmpacity('C', 3, 10)).toBe(57);
    expect(getAmpacity('E', 2, 70)).toBe(232);
    expect(getAmpacity('E', 3, 70)).toBe(196);
    expect(getAmpacity('C', 2, 95)).toBeNull();
  });

  it('3-phasig ist bei jedem Querschnitt nicht höher belastbar als 2 Adern', () => {
    for (const m of ['A2', 'B2', 'C', 'E'] as const) {
      for (const a of AMPACITY_SECTIONS) {
        expect(getAmpacity(m, 3, a)!).toBeLessThanOrEqual(getAmpacity(m, 2, a)!);
      }
    }
  });

  it('Praxisfall: 4 mm², 3~ 400 V, 57 A, 5 m, C → Δu klein, aber Iz 32 A → critical, empfohlen 10 mm²', () => {
    const r = calculateVoltageDrop({ ...base, crossSection: 4, installationMethod: 'C' });
    if (r.mode !== 'voltageDrop') throw new Error('Modus');
    expect(r.voltageDropPercent).toBeLessThan(1);
    expect(r.ampacity?.iz).toBe(32);
    expect(r.ampacity?.utilizationPercent).toBeCloseTo((57 / 32) * 100, 6);
    expect(r.ampacity?.overallStatus).toBe('critical');
    expect(r.ampacity?.warning).toContain('Überlastung');
    expect(r.ampacity?.minSectionAmpacity).toBe(10);
    expect(r.ampacity?.recommendedSection).toBe(10);
    expect(r.ampacity?.limitedBy).toBe('ampacity');
    expect(r.ampacity?.limitedByText).toBe('Begrenzt durch Strombelastbarkeit');
  });

  it('gleicher Fall mit Verlegeart B2 → empfohlen 16 mm² (Iz 62 A)', () => {
    const r = calculateVoltageDrop({ ...base, crossSection: 4, installationMethod: 'B2' });
    expect(r.ampacity?.iz).toBe(27);
    expect(r.ampacity?.recommendedSection).toBe(16);
    expect(getAmpacity('B2', 3, 16)).toBe(62);
  });

  it('langer Leitungsweg: 16 A, 60 m, 1~ 230 V → Spannungsfall maßgebend (6 mm²)', () => {
    const r = calculateVoltageDrop({
      mode: 'voltageDrop',
      currentType: 'ac1',
      voltage: 230,
      length: 60,
      loadType: 'current',
      current: 16,
      cosPhi: 1,
      crossSection: 2.5,
      installationMethod: 'C',
    });
    expect(r.ampacity?.minSectionAmpacity).toBe(1.5);
    expect(r.ampacity?.minSectionVoltageDrop).toBe(6);
    expect(r.ampacity?.recommendedSection).toBe(6);
    expect(r.ampacity?.limitedBy).toBe('voltageDrop');
    expect(r.ampacity?.limitedByText).toBe('Begrenzt durch Spannungsfall');
    // 2,5 mm² ist thermisch ok (Iz 27 A), aber Δu > 5 %
    expect(r.ampacity?.ampacityStatus).toBe('ok');
    expect(r.ampacity?.overallStatus).toBe('critical');
  });

  it('85 bis 100 % Auslastung ergibt mindestens warn, auch bei kleinem Δu', () => {
    // C, 2 Adern, 2,5 mm²: Iz 27 A, 25 A = 92,6 %
    const r = calculateVoltageDrop({
      mode: 'voltageDrop',
      currentType: 'ac1',
      voltage: 230,
      length: 5,
      loadType: 'current',
      current: 25,
      cosPhi: 1,
      crossSection: 2.5,
      installationMethod: 'C',
    });
    expect(r.ampacity?.ampacityStatus).toBe('warn');
    expect(r.ampacity?.overallStatus).toBe('warn');
  });

  it('bis 85 % Auslastung bleibt der Status ok', () => {
    const r = calculateVoltageDrop({
      mode: 'voltageDrop',
      currentType: 'ac1',
      voltage: 230,
      length: 5,
      loadType: 'current',
      current: 16,
      cosPhi: 1,
      crossSection: 2.5,
      installationMethod: 'C',
    });
    expect(r.ampacity?.ampacityStatus).toBe('ok');
    expect(r.ampacity?.overallStatus).toBe('ok');
  });

  it('Modus Querschnitt: Empfehlung ist das Maximum aus Δu und Iz', () => {
    const r = calculateVoltageDrop({
      mode: 'crossSection',
      currentType: 'ac3',
      voltage: 400,
      length: 5,
      loadType: 'current',
      current: 57,
      cosPhi: 1,
      maxDropPercent: 3,
      installationMethod: 'C',
    });
    expect(r.ampacity?.recommendedSection).toBe(10);
    expect(r.ampacity?.section).toBe(10);
    expect(r.ampacity?.overallStatus).not.toBe('critical');
  });

  it('ohne Verlegeart oder bei Aluminium gibt es keine Strombelastbarkeit', () => {
    expect(calculateVoltageDrop({ ...base, crossSection: 4 }).ampacity).toBeUndefined();
    expect(
      calculateVoltageDrop({
        ...base,
        crossSection: 4,
        material: 'aluminum',
        installationMethod: 'C',
      }).ampacity
    ).toBeUndefined();
  });

  it('Strom über der Tabelle (> 70 mm²) liefert keine Empfehlung', () => {
    const r = calculateVoltageDrop({
      ...base,
      current: 400,
      crossSection: 70,
      installationMethod: 'C',
    });
    expect(r.ampacity?.minSectionAmpacity).toBeNull();
    expect(r.ampacity?.recommendedSection).toBeNull();
    expect(r.ampacity?.overallStatus).toBe('critical');
  });

  it('berücksichtigt Reaktanz X′ ab 16 mm² bei AC mit cosφ < 1 (z. B. 50 und 120 mm²)', () => {
    const cos = 0.8;
    const sin = Math.sqrt(1 - cos * cos); // 0.6
    const len = 100;
    const cur = 150;
    const res50 = calculateVoltageDrop({
      mode: 'voltageDrop',
      currentType: 'ac3',
      voltage: 400,
      loadType: 'current',
      current: cur,
      length: len,
      crossSection: 50,
      cosPhi: cos,
      material: 'copper',
    }) as VoltageDropCalculationResult;
    const ohmic50 = (Math.sqrt(3) * len * cur * cos) / (56 * 50);
    const expected50 =
      Math.sqrt(3) * len * cur * (cos / (56 * 50) + 0.00008 * sin);
    expect(res50.voltageDrop).toBeGreaterThan(ohmic50);
    expect(res50.voltageDrop).toBeCloseTo(expected50, 6);

    const res120 = calculateVoltageDrop({
      mode: 'voltageDrop',
      currentType: 'ac3',
      voltage: 400,
      loadType: 'current',
      current: cur,
      length: len,
      crossSection: 120,
      cosPhi: cos,
      material: 'copper',
    }) as VoltageDropCalculationResult;
    const expected120 =
      Math.sqrt(3) * len * cur * (cos / (56 * 120) + 0.00008 * sin);
    expect(res120.voltageDrop).toBeCloseTo(expected120, 6);

    // Modus Querschnitt berücksichtigt X' ebenfalls bei 50/70/95/120 mm²
    const csRes = calculateVoltageDrop({
      mode: 'crossSection',
      currentType: 'ac3',
      voltage: 400,
      loadType: 'current',
      current: cur,
      length: len,
      maxDropPercent: 3, // 12 V
      cosPhi: cos,
      material: 'copper',
    }) as CrossSectionCalculationResult;
    expect(csRes.exactMinCrossSection).toBeGreaterThan(
      (Math.sqrt(3) * len * cur * cos) / (56 * 12)
    );
  });
});
