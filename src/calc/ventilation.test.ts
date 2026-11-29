import { describe, expect, it } from 'vitest';
import {
  MAX_STANDARD_DN_MM,
  STANDARD_DN_MM,
  calculateVentilation,
  classifyVelocity,
  equivalentDiameterMm,
  findNextStandardDn,
  roundAreaM2,
  type SizingResult,
  type VelocityResult,
} from './ventilation';

describe('calculateVentilation: Referenzfälle', () => {
  it('Rundrohr: 180 m³/h, DN 160 → v ≈ 2,49 m/s, ok', () => {
    const r = calculateVentilation({
      mode: 'velocity',
      volumeFlowM3h: 180,
      shape: 'round',
      diameterMm: 160,
    }) as VelocityResult;
    expect(r.velocityMs).toBeCloseTo(2.49, 2);
    expect(r.status).toBe('ok');
    expect(r.areaM2).toBeCloseTo(0.020106, 5);
    expect(r.areaCm2).toBeCloseTo(201.06, 1);
    expect(r.diameterMm).toBe(160);
    expect(r.equivalentDiameterMm).toBeNull();
    expect(r.aspectRatio).toBeNull();
  });

  it('Rechteckkanal: 500 m³/h, 300 × 150 mm → v ≈ 3,09 m/s, d_eq ≈ 228,5 mm, warn', () => {
    const r = calculateVentilation({
      mode: 'velocity',
      volumeFlowM3h: 500,
      shape: 'rect',
      widthMm: 300,
      heightMm: 150,
    }) as VelocityResult;
    expect(r.velocityMs).toBeCloseTo(3.09, 2);
    expect(r.equivalentDiameterMm).toBeCloseTo(228.5, 1);
    expect(r.aspectRatio).toBeCloseTo(2.0, 9);
    expect(r.areaM2).toBeCloseTo(0.045, 9);
    expect(r.status).toBe('warn');
    expect(r.diameterMm).toBeNull();
  });

  it('Sizing: 250 m³/h, v_max = 3,0 m/s → d_min ≈ 171,7 mm, DN 180, v ≈ 2,73 m/s', () => {
    const r = calculateVentilation({
      mode: 'sizing',
      volumeFlowM3h: 250,
      targetVelocity: 3.0,
    }) as SizingResult;
    expect(r.minDiameterMm).toBeCloseTo(171.7, 1);
    expect(r.recommendedDnMm).toBe(180);
    expect(r.velocityMs).toBeCloseTo(2.73, 2);
    expect(r.status).toBe('ok');
    expect(r.areaM2).toBeCloseTo(0.025447, 5);
  });
});

describe('Ampel-Status', () => {
  it('trennt ok / warn / critical an den Standard-Grenzen 3,0 und 5,0 m/s', () => {
    expect(classifyVelocity(3.0)).toBe('ok');
    expect(classifyVelocity(3.01)).toBe('warn');
    expect(classifyVelocity(5.0)).toBe('warn');
    expect(classifyVelocity(5.01)).toBe('critical');
  });

  it('nutzt optionale Grenzwerte', () => {
    expect(classifyVelocity(3.5, 4, 6)).toBe('ok');
    expect(classifyVelocity(5, 4, 6)).toBe('warn');
    expect(classifyVelocity(7, 4, 6)).toBe('critical');
  });

  it('wendet die Grenzwerte in der Berechnung an', () => {
    const r = calculateVentilation({
      mode: 'velocity',
      volumeFlowM3h: 180,
      shape: 'round',
      diameterMm: 160,
      maxVelocityOk: 2.0,
      maxVelocityWarn: 2.4,
    }) as VelocityResult;
    expect(r.velocityMs).toBeCloseTo(2.49, 2);
    expect(r.status).toBe('critical');
  });
});

describe('Hilfsfunktionen', () => {
  it('Kreisfläche und Huebscher-Durchmesser', () => {
    expect(roundAreaM2(1000)).toBeCloseTo(Math.PI / 4, 9);
    // Quadrat 200 × 200: d_eq ≈ 218,6 mm
    expect(equivalentDiameterMm(200, 200)).toBeCloseTo(218.6, 1);
  });

  it('nächstes Standard-DN: bei Gleichheit dasselbe, darüber das nächste, über DN 1000 null', () => {
    expect(findNextStandardDn(171.7)).toBe(180);
    expect(findNextStandardDn(180)).toBe(180);
    expect(findNextStandardDn(180.1)).toBe(200);
    expect(findNextStandardDn(50)).toBe(80);
    expect(findNextStandardDn(1000)).toBe(1000);
    expect(findNextStandardDn(1000.1)).toBe(1250);
    expect(findNextStandardDn(1250)).toBe(1250);
    expect(findNextStandardDn(1250.1)).toBeNull();
  });

  it('DN-Reihe ist aufsteigend', () => {
    for (let i = 1; i < STANDARD_DN_MM.length; i++) {
      expect(STANDARD_DN_MM[i]).toBeGreaterThan(STANDARD_DN_MM[i - 1]);
    }
  });

  it('Sizing über dem größten Standard-DN liefert keine Empfehlung', () => {
    const r = calculateVentilation({
      mode: 'sizing',
      volumeFlowM3h: 100000,
      targetVelocity: 2,
    }) as SizingResult;
    expect(r.minDiameterMm).toBeGreaterThan(MAX_STANDARD_DN_MM);
    expect(r.recommendedDnMm).toBeNull();
    expect(r.velocityMs).toBeNull();
    expect(r.status).toBeNull();
  });

  it('Seitenverhältnis ist unabhängig von der Reihenfolge ≥ 1', () => {
    const r = calculateVentilation({
      mode: 'velocity',
      volumeFlowM3h: 500,
      shape: 'rect',
      widthMm: 150,
      heightMm: 300,
    }) as VelocityResult;
    expect(r.aspectRatio).toBeCloseTo(2.0, 9);
  });
});

describe('Große RLT-Volumenströme bis 20.000 m³/h', () => {
  it('es gibt kein künstliches Limit beim Volumenstrom', () => {
    const r = calculateVentilation({
      mode: 'velocity',
      volumeFlowM3h: 20000,
      shape: 'round',
      diameterMm: 800,
    }) as VelocityResult;
    // A = π · 0,4² = 0,50265 m², v = 5,5556 / 0,50265 ≈ 11,05 m/s
    expect(r.velocityMs).toBeCloseTo(11.05, 2);
    expect(r.status).toBe('critical');
  });

  it('20.000 m³/h bei 6 m/s: d_min ≈ 1085,8 mm → DN 1250', () => {
    const r = calculateVentilation({
      mode: 'sizing',
      volumeFlowM3h: 20000,
      targetVelocity: 6,
    }) as SizingResult;
    expect(r.minDiameterMm).toBeCloseTo(1085.8, 1);
    expect(r.recommendedDnMm).toBe(1250);
    expect(r.velocityMs).toBeCloseTo(4.53, 2);
    expect(r.status).toBe('warn');
  });

  it('20.000 m³/h bei 3 m/s braucht mehr als DN 1250', () => {
    const r = calculateVentilation({
      mode: 'sizing',
      volumeFlowM3h: 20000,
      targetVelocity: 3,
    }) as SizingResult;
    expect(r.minDiameterMm).toBeCloseTo(1535.5, 1);
    expect(r.recommendedDnMm).toBeNull();
  });
});

describe('Fehlerfälle', () => {
  const round = { mode: 'velocity' as const, shape: 'round' as const, diameterMm: 160 };

  it('lehnt Volumenstrom ≤ 0 ab', () => {
    expect(() => calculateVentilation({ ...round, volumeFlowM3h: 0 })).toThrow(/Volumenstrom/);
    expect(() => calculateVentilation({ ...round, volumeFlowM3h: -5 })).toThrow(/Volumenstrom/);
    expect(() => calculateVentilation({ ...round, volumeFlowM3h: NaN })).toThrow(/Volumenstrom/);
  });

  it('lehnt Maße ≤ 0 ab', () => {
    expect(() => calculateVentilation({ ...round, volumeFlowM3h: 100, diameterMm: 0 })).toThrow(
      /Durchmesser/
    );
    expect(() =>
      calculateVentilation({
        mode: 'velocity',
        volumeFlowM3h: 100,
        shape: 'rect',
        widthMm: 0,
        heightMm: 100,
      })
    ).toThrow(/Breite/);
    expect(() =>
      calculateVentilation({
        mode: 'velocity',
        volumeFlowM3h: 100,
        shape: 'rect',
        widthMm: 100,
        heightMm: -1,
      })
    ).toThrow(/Höhe/);
    expect(() =>
      calculateVentilation({ mode: 'velocity', volumeFlowM3h: 100, shape: 'round' })
    ).toThrow(/Durchmesser/);
  });

  it('lehnt Ziel-Geschwindigkeit ≤ 0 ab', () => {
    expect(() =>
      calculateVentilation({ mode: 'sizing', volumeFlowM3h: 100, targetVelocity: 0 })
    ).toThrow(/Geschwindigkeit/);
    expect(() => calculateVentilation({ mode: 'sizing', volumeFlowM3h: 100 })).toThrow(
      /Geschwindigkeit/
    );
  });

  it('lehnt ungültige Grenzwerte ab', () => {
    expect(() => calculateVentilation({ ...round, volumeFlowM3h: 100, maxVelocityOk: 0 })).toThrow(
      /Grenzwert/
    );
    expect(() =>
      calculateVentilation({ ...round, volumeFlowM3h: 100, maxVelocityOk: 4, maxVelocityWarn: 3 })
    ).toThrow(/Grenzwert/);
  });
});
