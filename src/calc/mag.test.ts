import { describe, expect, it } from 'vitest';
import {
  SAFETY_VALVE_TOO_SMALL_MESSAGE,
  calculateMag,
  expansionFactorPercent,
  findNextStandardMagSize,
  type MagInput,
} from './mag';

const BASE: MagInput = {
  volumeL: 200,
  maxTempC: 70,
  staticHeightM: 7,
  safetyValveBar: 3.0,
  medium: 'water',
};

describe('calculateMag: Referenzfälle', () => {
  it('Wasser, 200 l, 70 °C, 7 m, 3,0 bar → V_n,min ≈ 17,59 l, 18 l', () => {
    const r = calculateMag(BASE);
    expect(r.expansionPercent).toBeCloseTo(2.27, 6);
    expect(r.expansionVolumeL).toBeCloseTo(4.54, 6);
    expect(r.waterSealL).toBe(3);
    expect(r.precharge).toBeCloseTo(1.0, 9);
    expect(r.fillPressureBar).toBeCloseTo(1.3, 9);
    expect(r.finalPressureBar).toBeCloseTo(2.5, 9);
    expect(r.minNominalVolumeL).toBeCloseTo(17.59, 2);
    expect(r.nominalSizeL).toBe(18);
  });

  it('Wasser, 400 l, 55 °C, 10 m, 2,5 bar → V_n,min ≈ 37,37 l, 50 l', () => {
    const r = calculateMag({
      volumeL: 400,
      maxTempC: 55,
      staticHeightM: 10,
      safetyValveBar: 2.5,
      medium: 'water',
    });
    expect(r.expansionVolumeL).toBeCloseTo(5.72, 6);
    expect(r.precharge).toBeCloseTo(1.3, 9);
    expect(r.fillPressureBar).toBeCloseTo(1.6, 9);
    expect(r.finalPressureBar).toBeCloseTo(2.0, 9);
    expect(r.minNominalVolumeL).toBeCloseTo(37.37, 2);
    expect(r.nominalSizeL).toBe(50);
  });
});

describe('calculateMag: weitere Fälle', () => {
  it('Glykol 30 % hat größeres V_e und V_n,min als Wasser', () => {
    const water = calculateMag(BASE);
    const glycol = calculateMag({ ...BASE, medium: 'glycol_30' });
    expect(glycol.expansionVolumeL).toBeCloseTo(7.0, 6);
    expect(glycol.expansionVolumeL).toBeGreaterThan(water.expansionVolumeL);
    expect(glycol.minNominalVolumeL).toBeCloseTo(23.33, 2);
    expect(glycol.minNominalVolumeL).toBeGreaterThan(water.minNominalVolumeL);
    expect(glycol.nominalSizeL).toBe(25);
  });

  it('nutzt für p_SV > 5 bar den Faktor 0,9', () => {
    const r = calculateMag({ ...BASE, safetyValveBar: 6.0 });
    expect(r.finalPressureBar).toBeCloseTo(5.4, 9);
  });

  it('p_SV = 5,0 bar zählt noch als „≤ 5“ (p_e = 4,5 bar)', () => {
    const r = calculateMag({ ...BASE, safetyValveBar: 5.0 });
    expect(r.finalPressureBar).toBeCloseTo(4.5, 9);
  });

  it('Vordruck ist mindestens 1,0 bar', () => {
    const r = calculateMag({ ...BASE, staticHeightM: 2 });
    expect(r.precharge).toBe(1.0);
  });

  it('Wasservorlage wächst bei großen Anlagen über 3 l (0,5 % von V_A)', () => {
    const r = calculateMag({ ...BASE, volumeL: 1000 });
    expect(r.waterSealL).toBeCloseTo(5, 9);
  });

  it('liefert null, wenn die größte Standardgröße nicht reicht', () => {
    const r = calculateMag({ ...BASE, volumeL: 50000 });
    expect(r.nominalSizeL).toBeNull();
  });
});

describe('expansionFactorPercent: Interpolation', () => {
  it('trifft Stützpunkte exakt', () => {
    expect(expansionFactorPercent('water', 40)).toBeCloseTo(0.75, 9);
    expect(expansionFactorPercent('water', 100)).toBeCloseTo(4.34, 9);
    expect(expansionFactorPercent('glycol_30', 55)).toBeCloseTo(2.45, 9);
  });

  it('interpoliert linear zwischen Stützpunkten', () => {
    // 65 °C Wasser: Mitte zwischen 60 (1,69) und 70 (2,27) = 1,98
    expect(expansionFactorPercent('water', 65)).toBeCloseTo(1.98, 9);
    // 45 °C Glykol: Mitte zwischen 40 (1,50) und 50 (2,10) = 1,80
    expect(expansionFactorPercent('glycol_30', 45)).toBeCloseTo(1.8, 9);
  });

  it('setzt unter 40 °C den Wert bei 40 °C an (konservativ)', () => {
    expect(expansionFactorPercent('water', 30)).toBeCloseTo(0.75, 9);
  });
});

describe('findNextStandardMagSize', () => {
  it('wählt die nächstgrößere Standardgröße, bei Gleichheit dieselbe', () => {
    expect(findNextStandardMagSize(17.59)).toBe(18);
    expect(findNextStandardMagSize(18)).toBe(18);
    expect(findNextStandardMagSize(18.01)).toBe(25);
    expect(findNextStandardMagSize(1)).toBe(8);
    expect(findNextStandardMagSize(1000)).toBe(1000);
    expect(findNextStandardMagSize(1000.1)).toBeNull();
  });
});

describe('calculateMag: Fehlerfälle', () => {
  it('meldet zu kleines Sicherheitsventil bei 25 m und 3,0 bar', () => {
    expect(() => calculateMag({ ...BASE, staticHeightM: 25, safetyValveBar: 3.0 })).toThrow(
      SAFETY_VALVE_TOO_SMALL_MESSAGE
    );
  });

  it('meldet den Fehler auch, wenn p_e genau p_0 entspricht', () => {
    // h = 20 m → p_0 = 2,3; p_SV = 2,8 → p_e = 2,3
    expect(() => calculateMag({ ...BASE, staticHeightM: 20, safetyValveBar: 2.8 })).toThrow(
      SAFETY_VALVE_TOO_SMALL_MESSAGE
    );
  });

  it('meldet Fehler, wenn p_F >= p_e (20 m Höhe, SV 3,0 bar → p_F 2,6 >= p_e 2,5)', () => {
    expect(() => calculateMag({ ...BASE, staticHeightM: 20, safetyValveBar: 3.0 })).toThrow(
      /Fülldruck/
    );
  });

  it('Dachzentrale h_stat = 0 m ist zulässig (p_st = 0 bar, Mindest-Vordruck greift)', () => {
    const r = calculateMag({ ...BASE, staticHeightM: 0 });
    expect(r.staticPressureBar).toBe(0);
    expect(r.precharge).toBe(1.0);
  });

  it('lehnt Werte ≤ 0 (bzw. h_stat < 0) ab', () => {
    expect(() => calculateMag({ ...BASE, volumeL: 0 })).toThrow(/Anlagenvolumen/);
    expect(() => calculateMag({ ...BASE, volumeL: -10 })).toThrow(/Anlagenvolumen/);
    expect(() => calculateMag({ ...BASE, staticHeightM: -1 })).toThrow(/Höhe/);
    expect(() => calculateMag({ ...BASE, safetyValveBar: 0 })).toThrow(/Sicherheitsventil/);
    expect(() => calculateMag({ ...BASE, safetyValveBar: -3 })).toThrow(/Sicherheitsventil/);
  });

  it('lehnt Temperaturen außerhalb 30–100 °C und nicht endliche Werte ab', () => {
    expect(() => calculateMag({ ...BASE, maxTempC: 29 })).toThrow(/Temperatur/);
    expect(() => calculateMag({ ...BASE, maxTempC: 101 })).toThrow(/Temperatur/);
    expect(() => calculateMag({ ...BASE, maxTempC: NaN })).toThrow(/Temperatur/);
    expect(() => calculateMag({ ...BASE, volumeL: Infinity })).toThrow();
  });
});

describe('calculateMag: optionale Druck-Parameter', () => {
  it('ohne Parameter gelten die bisherigen Defaults 0,3 / 1,0 / 0,3', () => {
    const implicit = calculateMag(BASE);
    const explicit = calculateMag({
      ...BASE,
      prePressureOffsetBar: 0.3,
      minPrePressureBar: 1.0,
      fillPressureOffsetBar: 0.3,
    });
    expect(explicit).toEqual(implicit);
  });

  it('prePressureOffsetBar verschiebt p_0 und p_F', () => {
    // h = 10 m → p_st = 1,0; Offset 0,5 → p_0 = 1,5; p_F = 1,8
    const r = calculateMag({ ...BASE, staticHeightM: 10, prePressureOffsetBar: 0.5 });
    expect(r.precharge).toBeCloseTo(1.5, 9);
    expect(r.fillPressureBar).toBeCloseTo(1.8, 9);
  });

  it('minPrePressureBar hebt einen kleinen Vordruck an', () => {
    const r = calculateMag({ ...BASE, staticHeightM: 2, minPrePressureBar: 1.5 });
    expect(r.precharge).toBe(1.5);
  });

  it('fillPressureOffsetBar ändert nur p_F', () => {
    const base = calculateMag(BASE);
    const r = calculateMag({ ...BASE, fillPressureOffsetBar: 0.5 });
    expect(r.fillPressureBar).toBeCloseTo(1.5, 9);
    expect(r.minNominalVolumeL).toBeCloseTo(base.minNominalVolumeL, 9);
  });

  it('ein höherer Vordruck vergrößert das Mindestvolumen', () => {
    const base = calculateMag(BASE);
    const r = calculateMag({ ...BASE, minPrePressureBar: 1.5 });
    expect(r.minNominalVolumeL).toBeGreaterThan(base.minNominalVolumeL);
  });

  it('lehnt ungültige Parameter ab', () => {
    expect(() => calculateMag({ ...BASE, prePressureOffsetBar: -0.1 })).toThrow(
      /Vordruck-Aufschlag/
    );
    expect(() => calculateMag({ ...BASE, minPrePressureBar: 0 })).toThrow(/Mindest-Vordruck/);
    expect(() => calculateMag({ ...BASE, fillPressureOffsetBar: NaN })).toThrow(
      /Fülldruck-Aufschlag/
    );
  });
});
