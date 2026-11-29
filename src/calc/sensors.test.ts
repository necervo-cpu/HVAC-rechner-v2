import { describe, expect, it } from 'vitest';
import {
  getSensorSurroundingTable,
  resistanceToTemp,
  SENSOR_DEFINITIONS,
  SENSOR_GROUPS,
  tempToResistance,
  type SensorType,
} from './sensors';

describe('sensors Rechenlogik', () => {
  describe('Referenz-Testfälle aus SPEC.md', () => {
    it('PT1000: 0 °C → 1000,00 Ω, 100 °C → 1385,06 Ω, −20 °C → 921,60 Ω', () => {
      const r0 = tempToResistance('PT1000', 0);
      const r100 = tempToResistance('PT1000', 100);
      const rMinus20 = tempToResistance('PT1000', -20);

      expect(r0).toBeCloseTo(1000.0, 2);
      expect(Number(r0.toFixed(2))).toBe(1000.0);

      expect(Math.abs(r100 - 1385.06)).toBeLessThan(0.01);
      expect(Number((r100 + 1e-6).toFixed(2))).toBe(1385.06);

      expect(rMinus20).toBeCloseTo(921.6, 2);
      expect(Number(rMinus20.toFixed(2))).toBe(921.6);
    });

    it('NTC 10k (B3977): 25 °C → 10 000 Ω, 0 °C → ≈ 33 900 Ω', () => {
      const r25 = tempToResistance('NTC_10K_3977', 25);
      const r0 = tempToResistance('NTC_10K_3977', 0);

      expect(Math.round(r25)).toBe(10000);
      expect(Math.round(r0)).toBe(33900);
    });

    it('KTY81-210: 25 °C → 2000 Ω, 0 °C → 1630 Ω und NXP-Kennlinie bis 150 °C', () => {
      expect(tempToResistance('KTY81_210', 25)).toBe(2000);
      expect(tempToResistance('KTY81_210', 0)).toBe(1630);
      expect(tempToResistance('KTY81_210', 120)).toBe(3817);
      expect(tempToResistance('KTY81_210', 130)).toBe(4008);
      expect(tempToResistance('KTY81_210', 140)).toBe(4166);
      expect(tempToResistance('KTY81_210', 150)).toBe(4280);
    });

    it('NI1000_DIN: vollständiges DIN-43760-Polynom inkl. CT⁴ + DT⁶ und Rückrechnung', () => {
      const rMinus40 = tempToResistance('NI1000_DIN', -40);
      const r100 = tempToResistance('NI1000_DIN', 100);
      const r150 = tempToResistance('NI1000_DIN', 150);
      expect(rMinus40).toBeCloseTo(791.31, 2);
      expect(r100).toBeCloseTo(1617.79, 2);
      expect(r150).toBeCloseTo(1986.35, 2);
      expect(resistanceToTemp('NI1000_DIN', rMinus40)).toBeCloseTo(-40, 4);
      expect(resistanceToTemp('NI1000_DIN', r100)).toBeCloseTo(100, 4);
      expect(resistanceToTemp('NI1000_DIN', r150)).toBeCloseTo(150, 4);
    });
  });

  describe('Hin- und Rückrechnung für alle Fühlertypen (Toleranz < 0,05 K)', () => {
    const allSensors: SensorType[] = [
      'PT1000',
      'PT100',
      'NTC_10K_3977',
      'NTC_10K_3435',
      'NTC_5K_3977',
      'KTY81_210',
      'NI1000_DIN',
      'PT500',
      'LG_NI1000',
      'KTY81_110',
      'NTC_2K',
      'NTC_5K_3470',
      'NTC_12K',
      'NTC_20K',
      'NTC_50K',
    ];

    const testTemps = [-15, 0, 12.3, 25, 48.7, 75];

    allSensors.forEach((sensor) => {
      it(`rechnet für ${sensor} reversibel hin und zurück (ΔT < 0,05 K)`, () => {
        const meta = SENSOR_DEFINITIONS[sensor];

        testTemps.forEach((t) => {
          if (t >= meta.minTempC && t <= meta.maxTempC) {
            const r = tempToResistance(sensor, t);
            const tCalculated = resistanceToTemp(sensor, r);
            const diff = Math.abs(tCalculated - t);
            expect(diff).toBeLessThan(0.05);
          }
        });
      });
    });
  });

  describe('PT100 Skalierung', () => {
    it('verhält sich wie PT1000 geteilt durch 10', () => {
      const rPt1000 = tempToResistance('PT1000', 50);
      const rPt100 = tempToResistance('PT100', 50);
      expect(rPt100).toBeCloseTo(rPt1000 / 10, 4);
    });
  });

  describe('Umgebungs-Vergleichstabelle getSensorSurroundingTable', () => {
    it('erzeugt Stufen -10 K, -5 K, 0 K, +5 K, +10 K', () => {
      const table = getSensorSurroundingTable('PT1000', 20);
      expect(table).toHaveLength(5);
      expect(table.map((e) => e.offsetK)).toEqual([-10, -5, 0, 5, 10]);
      expect(table.map((e) => e.tempC)).toEqual([10, 15, 20, 25, 30]);

      const center = table.find((e) => e.offsetK === 0);
      expect(center?.isValid).toBe(true);
      expect(center?.resistanceOhm).toBeCloseTo(tempToResistance('PT1000', 20), 2);
    });

    it('markiert Einträge außerhalb des Messbereichs als invalid', () => {
      const table = getSensorSurroundingTable('NTC_10K_3977', -38);
      const minus10 = table.find((e) => e.offsetK === -10); // -48 °C < -40 °C
      expect(minus10?.isValid).toBe(false);
    });
  });

  describe('Fehlerbehandlung und Validierung', () => {
    it('wirft Fehler bei Widerstand <= 0', () => {
      expect(() => resistanceToTemp('PT1000', 0)).toThrow(
        'Widerstand muss eine positive Zahl größer 0 Ω sein.'
      );
      expect(() => resistanceToTemp('PT1000', -50)).toThrow(
        'Widerstand muss eine positive Zahl größer 0 Ω sein.'
      );
    });

    it('wirft Fehler bei Temperatur außerhalb des Messbereichs', () => {
      expect(() => tempToResistance('NTC_10K_3977', -60)).toThrow('außerhalb des Messbereichs');
      expect(() => tempToResistance('NTC_10K_3977', 200)).toThrow('außerhalb des Messbereichs');
    });

    it('wirft Fehler bei unplausiblem Widerstand außerhalb des Sensorbereichs', () => {
      expect(() => resistanceToTemp('PT1000', 50000)).toThrow('außerhalb des Bereichs');
      expect(() => resistanceToTemp('NTC_10K_3977', 10)).toThrow('außerhalb des Bereichs');
      expect(() => resistanceToTemp('NTC_10K_3977', 0.0001)).toThrow('außerhalb des Bereichs');
      expect(() => resistanceToTemp('NTC_50K', 50)).toThrow('außerhalb des Bereichs');
    });
  });

  describe('Erweiterte Fühlerliste', () => {
    it('Nennwerte: PT500 0 °C, LG-Ni1000 0 °C, KTY 81-110/210 bei 25 °C', () => {
      expect(tempToResistance('PT500', 0)).toBeCloseTo(500, 6);
      expect(tempToResistance('LG_NI1000', 0)).toBeCloseTo(1000, 6);
      expect(tempToResistance('NI1000_DIN', 0)).toBeCloseTo(1000, 6);
      expect(tempToResistance('KTY81_110', 25)).toBeCloseTo(1000, 6);
      expect(tempToResistance('KTY81_210', 25)).toBeCloseTo(2000, 6);
    });

    it('LG-Ni1000: Stützpunkte von −50 °C bis +150 °C (TK 5000)', () => {
      expect(tempToResistance('LG_NI1000', -50)).toBeCloseTo(790.88, 2);
      expect(tempToResistance('LG_NI1000', -20)).toBeCloseTo(913.48, 2);
      expect(tempToResistance('LG_NI1000', 20)).toBeCloseTo(1090.65, 2);
      expect(tempToResistance('LG_NI1000', 50)).toBeCloseTo(1234.98, 2);
      expect(tempToResistance('LG_NI1000', 100)).toBeCloseTo(1500.0, 2);
      expect(tempToResistance('LG_NI1000', 150)).toBeCloseTo(1799.31, 2);
      expect(resistanceToTemp('LG_NI1000', 1234.98)).toBeCloseTo(50, 2);
    });

    it('NTC-Nennwerte bei 25 °C', () => {
      const r25: Record<string, number> = {
        NTC_2K: 2000,
        NTC_5K_3470: 5000,
        NTC_10K_3435: 10000,
        NTC_10K_3977: 10000,
        NTC_12K: 12000,
        NTC_20K: 20000,
        NTC_50K: 50000,
      };
      for (const [id, r] of Object.entries(r25)) {
        expect(tempToResistance(id as SensorType, 25)).toBeCloseTo(r, 6);
      }
    });

    it('PT500 verhält sich wie PT1000 geteilt durch 2', () => {
      expect(tempToResistance('PT500', 100)).toBeCloseTo(tempToResistance('PT1000', 100) / 2, 6);
    });

    it('Rückrechnung der Nennwerte liefert Nenntemperatur', () => {
      expect(resistanceToTemp('PT500', 500)).toBeCloseTo(0, 4);
      expect(resistanceToTemp('KTY81_210', 2000)).toBeCloseTo(25, 4);
      expect(resistanceToTemp('NTC_20K', 20000)).toBeCloseTo(25, 4);
      expect(resistanceToTemp('LG_NI1000', 1000)).toBeCloseTo(0, 4);
    });

    it('enthält keine Herstellernamen in Namen und Unterzeilen', () => {
      for (const m of Object.values(SENSOR_DEFINITIONS)) {
        expect(`${m.name} ${m.description}`).not.toMatch(/carel|siemens|landis|honeywell/i);
      }
    });

    it('SENSOR_GROUPS deckt alle sichtbaren Fühler genau einmal ab', () => {
      const grouped = [...SENSOR_GROUPS.PTC, ...SENSOR_GROUPS.NTC];
      const visible = Object.values(SENSOR_DEFINITIONS)
        .filter((m) => !m.hidden)
        .map((m) => m.id);
      expect([...grouped].sort()).toEqual([...visible].sort());
    });
  });
});
