import { describe, expect, it } from 'vitest';
import { calculateMixing } from './mixingTemp';

describe('calculateMixing', () => {
  it('10 l/min 60 °C + 10 l/min 10 °C → 35,0 °C, 20 l/min', () => {
    const r = calculateMixing({ mode: 'resultTemp', temp1C: 10, temp2C: 60, flow1: 10, flow2: 10 });
    expect(r.mixTempC).toBeCloseTo(35, 9);
    expect(r.totalFlow).toBeCloseTo(20, 9);
  });
  it('Zieltemperatur 38 °C aus 10 °C und 60 °C bei 12 l/min → 56 % warm', () => {
    const r = calculateMixing({
      mode: 'ratio',
      temp1C: 10,
      temp2C: 60,
      targetTempC: 38,
      totalFlow: 12,
    });
    expect(r.share2Percent).toBeCloseTo(56, 6);
    expect(r.flow2).toBeCloseTo(6.72, 6);
    expect(r.flow1).toBeCloseTo(5.28, 6);
  });
  it('Zieltemperatur außerhalb oder gleiche Temperaturen werfen Fehler', () => {
    expect(() =>
      calculateMixing({ mode: 'ratio', temp1C: 10, temp2C: 60, targetTempC: 70, totalFlow: 10 })
    ).toThrow();
    expect(() =>
      calculateMixing({ mode: 'ratio', temp1C: 30, temp2C: 30, targetTempC: 30, totalFlow: 10 })
    ).toThrow();
  });
  it('ungültige Volumenströme werfen Fehler', () => {
    expect(() =>
      calculateMixing({ mode: 'resultTemp', temp1C: 10, temp2C: 60, flow1: 0, flow2: 0 })
    ).toThrow();
    expect(() =>
      calculateMixing({ mode: 'resultTemp', temp1C: 10, temp2C: 60, flow1: -1, flow2: 5 })
    ).toThrow();
  });
});
