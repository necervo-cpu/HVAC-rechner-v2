import { describe, expect, it } from 'vitest';
import { calculatePressureTest } from './pressureTest';

describe('calculatePressureTest', () => {
  it('Heizung, 3,0 bar → 4,0 bar (Mindestaufschlag +1 bar greift)', () => {
    expect(calculatePressureTest('heating', 3).testPressureBar).toBeCloseTo(4, 9);
  });
  it('Heizung, 6 bar → 7,8 bar (1,3× greift)', () => {
    expect(calculatePressureTest('heating', 6).testPressureBar).toBeCloseTo(7.8, 9);
  });
  it('Trinkwasser Verfahren A (Metall): 10 bar → 11 bar, 10 min, 0,0 bar Abfall', () => {
    const r = calculatePressureTest('drinkingA', 10);
    expect(r.testPressureBar).toBeCloseTo(11, 9);
    expect(r.durationText).toContain('10 min');
    expect(r.dropText).toContain('0,0 bar');
  });
  it('Trinkwasser Verfahren B (Kunststoff): 10 bar → 11 bar, Vorprüfung 30 min + Hauptprüfung 120 min', () => {
    const r = calculatePressureTest('drinkingB', 10);
    expect(r.testPressureBar).toBeCloseTo(11, 9);
    expect(r.durationText).toContain('30 min');
    expect(r.durationText).toContain('120 min');
    expect(r.dropText).toContain('0,6 bar');
    expect(r.dropText).toContain('0,2 bar');
  });
  it('FBH (DIN EN 1264-4): 2 bar → 6 bar, 3 bar → 6 bar, 4 bar → 8 bar', () => {
    expect(calculatePressureTest('ufh', 2).testPressureBar).toBeCloseTo(6, 9);
    expect(calculatePressureTest('ufh', 3).testPressureBar).toBeCloseTo(6, 9);
    expect(calculatePressureTest('ufh', 4).testPressureBar).toBeCloseTo(8, 9);
  });
  it('Prüfzeit und Druckabfall sind angegeben', () => {
    const r = calculatePressureTest('heating', 3);
    expect(r.durationText).toContain('h');
    expect(r.dropText).toContain('bar');
  });
  it('ungültige Eingaben werfen Fehler', () => {
    expect(() => calculatePressureTest('heating', 0)).toThrow();
    expect(() => calculatePressureTest('x' as never, 3)).toThrow();
  });
});
