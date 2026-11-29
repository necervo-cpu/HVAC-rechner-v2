import { describe, expect, it } from 'vitest';
import { PIPE_SERIES, calculatePipeSizing } from './pipeSizing';

const base = { material: 'profipress' as const, flowUnit: 'lph' as const };

describe('calculatePipeSizing', () => {
  it('1000 l/h, Profipress 28×1,5 → 0,57 m/s ok', () => {
    const r = calculatePipeSizing({ ...base, dimension: '28×1,5', flow: 1000 });
    expect(r.velocityMs).toBeCloseTo(0.566, 2);
    expect(r.status).toBe('ok');
  });

  it('1000 l/h, Profipress 15×1,0 → 2,09 m/s critical, Empfehlung 22×1', () => {
    const r = calculatePipeSizing({ ...base, dimension: '15×1,0', flow: 1000 });
    expect(r.velocityMs).toBeCloseTo(2.09, 2);
    expect(r.status).toBe('critical');
    expect(r.recommended?.label).toBe('22×1,0');
  });

  it('Zwischenbereiche: 1,0–1,5 m/s warn, < 0,3 m/s warn', () => {
    expect(calculatePipeSizing({ ...base, dimension: '18×1,0', flow: 1000 }).status).toBe('warn'); // 1,38 m/s
    const slow = calculatePipeSizing({ ...base, dimension: '54×2,0', flow: 1000 });
    expect(slow.status).toBe('warn');
    expect(slow.message).toContain('Entlüftung');
  });

  it('Einheiten l/min und m³/h liefern denselben Wert', () => {
    const a = calculatePipeSizing({ ...base, dimension: '28×1,5', flow: 1000 });
    const b = calculatePipeSizing({
      ...base,
      dimension: '28×1,5',
      flow: 1000 / 60,
      flowUnit: 'lpm',
    });
    const c = calculatePipeSizing({ ...base, dimension: '28×1,5', flow: 1, flowUnit: 'm3h' });
    expect(b.velocityMs).toBeCloseTo(a.velocityMs, 9);
    expect(c.velocityMs).toBeCloseTo(a.velocityMs, 9);
  });

  it('keine ausreichende Dimension → recommended null', () => {
    const r = calculatePipeSizing({ ...base, dimension: '54×2,0', flow: 50000 });
    expect(r.recommended).toBeNull();
  });

  it('Rohrreihen sind aufsteigend und vollständig', () => {
    for (const series of Object.values(PIPE_SERIES)) {
      for (let i = 1; i < series.length; i++)
        expect(series[i].innerMm).toBeGreaterThan(series[i - 1].innerMm);
    }
  });

  it('Viega-Systeme: Anzahl der Dimensionen', () => {
    expect(PIPE_SERIES.profipress).toHaveLength(10);
    expect(PIPE_SERIES.prestabo).toHaveLength(10);
    expect(PIPE_SERIES.sanpress).toHaveLength(10);
    expect(PIPE_SERIES.raxofix).toHaveLength(7);
  });

  it('Prestabo 22×1,5 → di = 19,0 mm', () => {
    const r = calculatePipeSizing({
      material: 'prestabo',
      dimension: '22×1,5',
      flow: 1000,
      flowUnit: 'lph',
    });
    expect(r.dimension.innerMm).toBe(19);
    expect(r.velocityMs).toBeCloseTo(0.98, 2);
    expect(r.status).toBe('ok');
  });

  it('Raxofix 20×2,8 → di = 14,4 mm', () => {
    const r = calculatePipeSizing({
      material: 'raxofix',
      dimension: '20×2,8',
      flow: 1000,
      flowUnit: 'lph',
    });
    expect(r.dimension.innerMm).toBe(14.4);
    expect(r.velocityMs).toBeCloseTo(1.71, 2);
    expect(r.status).toBe('critical');
  });

  it('Großdimensionen 76,1×2,0 (72,1 mm) und 108×2,5 (103 mm) Profipress', () => {
    expect(PIPE_SERIES.profipress[7].innerMm).toBe(72.1);
    expect(PIPE_SERIES.profipress[9].innerMm).toBe(103);
  });

  it('Dimension eines anderen Systems wird abgelehnt', () => {
    expect(() =>
      calculatePipeSizing({ material: 'raxofix', dimension: '28×1,5', flow: 100, flowUnit: 'lph' })
    ).toThrow();
  });

  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculatePipeSizing({ ...base, dimension: '28×1,5', flow: 0 })).toThrow();
    expect(() => calculatePipeSizing({ ...base, dimension: '99×9', flow: 10 })).toThrow();
  });
});
