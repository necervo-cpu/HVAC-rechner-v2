import { describe, expect, it } from 'vitest';
import { checkHysteresis } from './hysteresisCheck';

describe('checkHysteresis', () => {
  it('Heizen, Soll 20, H 2 K, symmetrisch → EIN bei 19 °C, AUS bei 21 °C', () => {
    const r = checkHysteresis(20, 2, 'symmetric', 'heating', 20);
    expect(r.onPoint).toBe(19);
    expect(r.offPoint).toBe(21);
    expect(r.state).toBe('hold');
  });
  it('Zustände Heizen: 18,5 → EIN, 19 → EIN, 20 → halten, 21 → AUS', () => {
    const s = (v: number) => checkHysteresis(20, 2, 'symmetric', 'heating', v).state;
    expect([s(18.5), s(19), s(20), s(21), s(22)]).toEqual(['on', 'on', 'hold', 'off', 'off']);
  });
  it('Kühlen spiegelt: EIN bei 21 °C, AUS bei 19 °C', () => {
    const r = checkHysteresis(20, 2, 'symmetric', 'cooling', 22);
    expect(r.onPoint).toBe(21);
    expect(r.offPoint).toBe(19);
    expect(r.state).toBe('on');
    expect(checkHysteresis(20, 2, 'symmetric', 'cooling', 18).state).toBe('off');
  });
  it('Unterhalb: Band Soll−H bis Soll; Oberhalb: Soll bis Soll+H', () => {
    const below = checkHysteresis(20, 2, 'below', 'heating', 19);
    expect([below.onPoint, below.offPoint]).toEqual([18, 20]);
    const above = checkHysteresis(20, 2, 'above', 'heating', 19);
    expect([above.onPoint, above.offPoint]).toEqual([20, 22]);
    expect(above.state).toBe('on');
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => checkHysteresis(20, 0, 'symmetric', 'heating', 20)).toThrow();
    expect(() => checkHysteresis(NaN, 2, 'symmetric', 'heating', 20)).toThrow();
    expect(() => checkHysteresis(20, 2, 'x' as never, 'heating', 20)).toThrow();
    expect(() => checkHysteresis(20, 2, 'symmetric', 'x' as never, 20)).toThrow();
  });
});
