import { describe, expect, it } from 'vitest';
import { calculateHeatRecovery } from './heatRecovery';

describe('calculateHeatRecovery', () => {
  it('AU 0, ZU 18, AB 21 → 85,7 % ok', () => {
    const r = calculateHeatRecovery({ outdoorC: 0, supplyC: 18, extractC: 21 });
    expect(r.efficiencyPercent).toBeCloseTo(85.7, 1);
    expect(r.status).toBe('ok');
  });
  it('Grenzen: 75 % ok, 60 % warn, 59 % critical', () => {
    expect(calculateHeatRecovery({ outdoorC: 0, supplyC: 15, extractC: 20 }).status).toBe('ok');
    expect(calculateHeatRecovery({ outdoorC: 0, supplyC: 12, extractC: 20 }).status).toBe('warn');
    const low = calculateHeatRecovery({ outdoorC: 0, supplyC: 11.8, extractC: 20 });
    expect(low.status).toBe('critical');
    expect(low.note).toContain('Bypass');
  });
  it('Differenz unter 2 K wird abgefangen', () => {
    expect(() => calculateHeatRecovery({ outdoorC: 20, supplyC: 20, extractC: 21 })).toThrow(/2 K/);
    expect(() => calculateHeatRecovery({ outdoorC: 5, supplyC: 10, extractC: 5 })).toThrow();
  });
  it('unplausible Werte werden markiert', () => {
    const r = calculateHeatRecovery({ outdoorC: 0, supplyC: 25, extractC: 21 });
    expect(r.status).toBe('warn');
    expect(r.note).not.toBeNull();
  });
  it('Presets verschieben die Grenzen', () => {
    expect(
      calculateHeatRecovery({ outdoorC: 0, supplyC: 17, extractC: 20, minOk: 90, minWarn: 80 })
        .status
    ).toBe('warn');
  });
});
