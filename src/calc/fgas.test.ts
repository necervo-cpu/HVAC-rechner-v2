import { describe, expect, it } from 'vitest';
import { REFRIGERANTS, calculateFGas } from './fgas';

const base = { isHermetic: false, hasLeakDetection: false };

describe('calculateFGas: Referenzfälle', () => {
  it('R32, 2,5 kg → 1,69 t, keine Pflicht, Schwelle 7,41 kg', () => {
    const r = calculateFGas({ ...base, refrigerantId: 'R32', chargeKg: 2.5 });
    expect(r.co2EquivalentTons).toBeCloseTo(1.6875, 4);
    expect(r.co2EquivalentTons.toFixed(2)).toBe('1.69');
    expect(r.status).toBe('ok');
    expect(r.intervalMonths).toBeNull();
    expect(r.thresholdKg).toBeCloseTo(7.41, 2);
    expect(r.logbookRequired).toBe(false);
  });

  it('R410A, 3,0 kg, nicht hermetisch → 6,26 t, 12 Monate (warn)', () => {
    const r = calculateFGas({ ...base, refrigerantId: 'R410A', chargeKg: 3 });
    expect(r.co2EquivalentTons.toFixed(2)).toBe('6.26');
    expect(r.intervalMonths).toBe(12);
    expect(r.status).toBe('warn');
    expect(r.logbookRequired).toBe(true);
    expect(r.thresholdKg).toBeCloseTo(2.39, 2);
  });

  it('R410A, 3,0 kg, hermetisch → 6,26 t, keine Pflicht', () => {
    const r = calculateFGas({ ...base, isHermetic: true, refrigerantId: 'R410A', chargeKg: 3 });
    expect(r.co2EquivalentTons.toFixed(2)).toBe('6.26');
    expect(r.status).toBe('ok');
    expect(r.intervalMonths).toBeNull();
    expect(r.thresholdKg).toBeCloseTo(4.79, 2);
  });

  it('R404A, 15 kg, mit Leckage-Erkennung → 58,83 t, 12 Monate (warn)', () => {
    const r = calculateFGas({
      ...base,
      hasLeakDetection: true,
      refrigerantId: 'R404A',
      chargeKg: 15,
    });
    expect(r.co2EquivalentTons.toFixed(2)).toBe('58.83');
    expect(r.intervalMonths).toBe(12);
    expect(r.status).toBe('warn');
  });

  it('R404A, 15 kg, ohne Leckage-Erkennung → 6 Monate', () => {
    const r = calculateFGas({ ...base, refrigerantId: 'R404A', chargeKg: 15 });
    expect(r.intervalMonths).toBe(6);
  });

  it('R410A, 250 kg, ohne Leckage-Erkennung → 522,0 t, critical, Pflicht-System', () => {
    const r = calculateFGas({ ...base, refrigerantId: 'R410A', chargeKg: 250 });
    expect(r.co2EquivalentTons.toFixed(1)).toBe('522.0');
    expect(r.status).toBe('critical');
    expect(r.intervalMonths).toBe(3);
    expect(r.leakDetectionMandatory).toBe(true);
    expect(r.warning).not.toBeNull();
  });

  it('R410A, 250 kg, mit Leckage-Erkennung → 6 Monate (warn)', () => {
    const r = calculateFGas({
      ...base,
      hasLeakDetection: true,
      refrigerantId: 'R410A',
      chargeKg: 250,
    });
    expect(r.status).toBe('warn');
    expect(r.intervalMonths).toBe(6);
    expect(r.leakDetectionMandatory).toBe(true);
  });

  it('R290, 1,5 kg → keine F-Gas-Pflicht, Klasse A3', () => {
    const r = calculateFGas({ ...base, refrigerantId: 'R290', chargeKg: 1.5 });
    expect(r.status).toBe('ok');
    expect(r.intervalMonths).toBeNull();
    expect(r.thresholdKg).toBeNull();
    expect(r.logbookRequired).toBe(false);
    expect(r.refrigerant.safetyClass).toBe('A3');
  });
});

describe('calculateFGas: HFO (kg-Regel)', () => {
  it('R1234yf, 0,8 kg → keine Pflicht', () => {
    const r = calculateFGas({ ...base, refrigerantId: 'R1234yf', chargeKg: 0.8 });
    expect(r.status).toBe('ok');
    expect(r.thresholdKg).toBe(1);
  });

  it('R1234yf, 1,5 kg → 12 Monate; hermetisch (< 2 kg) → keine Pflicht', () => {
    expect(calculateFGas({ ...base, refrigerantId: 'R1234yf', chargeKg: 1.5 }).intervalMonths).toBe(
      12
    );
    const h = calculateFGas({ ...base, isHermetic: true, refrigerantId: 'R1234yf', chargeKg: 1.5 });
    expect(h.status).toBe('ok');
    expect(h.thresholdKg).toBe(2);
  });

  it('R1234yf, Stufen 10 kg, 100 kg', () => {
    expect(calculateFGas({ ...base, refrigerantId: 'R1234yf', chargeKg: 10 }).intervalMonths).toBe(
      6
    );
    const big = calculateFGas({ ...base, refrigerantId: 'R1234yf', chargeKg: 100 });
    expect(big.status).toBe('critical');
    expect(big.intervalMonths).toBe(3);
    expect(big.leakDetectionMandatory).toBe(true);
  });
});

describe('calculateFGas: Grenzen und Ungültiges', () => {
  it('genau 5 t CO₂e ist prüfpflichtig', () => {
    const r = calculateFGas({ ...base, refrigerantId: 'R404A', chargeKg: 5000 / 3922 });
    expect(r.intervalMonths).toBe(12);
  });

  it('Füllmenge ≤ 0 oder ungültig wirft Fehler', () => {
    expect(() => calculateFGas({ ...base, refrigerantId: 'R32', chargeKg: 0 })).toThrow();
    expect(() => calculateFGas({ ...base, refrigerantId: 'R32', chargeKg: -1 })).toThrow();
    expect(() => calculateFGas({ ...base, refrigerantId: 'R32', chargeKg: NaN })).toThrow();
  });

  it('unbekanntes Kältemittel wirft Fehler', () => {
    expect(() => calculateFGas({ ...base, refrigerantId: 'R999', chargeKg: 1 })).toThrow();
  });

  it('Kältemittel-Liste enthält 13 Einträge', () => {
    expect(REFRIGERANTS).toHaveLength(13);
  });
});

describe('calculateFGas: EU-VO 2024/573 HFO-Gemische, Anhang VI & Wohngebäude', () => {
  it('Anhang-VI-GWP-Werte der R1234yf-Gemische sind aktuell', () => {
    const map = Object.fromEntries(REFRIGERANTS.map((r) => [r.id, r.gwp]));
    expect(map.R454B).toBe(465);
    expect(map.R454C).toBe(146);
    expect(map.R452B).toBe(697);
    expect(map.R449A).toBe(1396);
    expect(map.R513A).toBe(629);
  });

  it('R454C 5 kg nicht hermetisch: HFO-Anteil (3,925 kg) erzwingt jährliche Prüfung (Schwelle ~1,27 kg)', () => {
    const r = calculateFGas({ ...base, refrigerantId: 'R454C', chargeKg: 5 });
    expect(r.hfoChargeKg).toBeCloseTo(3.925, 3);
    expect(r.governingRule).toBe('hfoKg');
    expect(r.thresholdKg).toBeCloseTo(1 / 0.785, 4);
    expect(r.intervalMonths).toBe(12);
    expect(r.status).toBe('warn');
    expect(r.logbookRequired).toBe(true);
  });

  it('R454B, R513A, R452B: HFO-kg-Grenzen greifen vor CO₂e-Grenzen', () => {
    const r454b = calculateFGas({ ...base, refrigerantId: 'R454B', chargeKg: 3.3 });
    expect(r454b.thresholdKg).toBeCloseTo(1 / 0.311, 4);
    expect(r454b.intervalMonths).toBe(12);

    const r513a = calculateFGas({ ...base, refrigerantId: 'R513A', chargeKg: 2.0 });
    expect(r513a.thresholdKg).toBeCloseTo(1 / 0.56, 4);
    expect(r513a.intervalMonths).toBe(12);

    const r452b = calculateFGas({ ...base, refrigerantId: 'R452B', chargeKg: 4.0 });
    expect(r452b.thresholdKg).toBeCloseTo(1 / 0.26, 4);
    expect(r452b.intervalMonths).toBe(12);
  });

  it('Wohngebäude-Ausnahme: hermetisch < 3 kg befreit, >= 3 kg prüfpflichtig', () => {
    const exempt = calculateFGas({
      ...base,
      isHermetic: true,
      isResidential: true,
      refrigerantId: 'R454C',
      chargeKg: 2.6,
    });
    expect(exempt.thresholdKg).toBe(3);
    expect(exempt.intervalMonths).toBeNull();
    expect(exempt.status).toBe('ok');

    const nonRes = calculateFGas({
      ...base,
      isHermetic: true,
      isResidential: false,
      refrigerantId: 'R454C',
      chargeKg: 2.6,
    });
    expect(nonRes.intervalMonths).toBe(12);
    expect(nonRes.status).toBe('warn');
  });
});
