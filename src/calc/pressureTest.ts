/** Druckprobe: Prüfdruck, Prüfzeit und zulässiger Druckabfall nach Norm. Reine Rechenlogik. */

export type PressureTestSystem = 'heating' | 'drinkingA' | 'drinkingB' | 'ufh';

export const PRESSURE_TEST_SYSTEMS: Record<
  PressureTestSystem,
  { label: string; rule: string; durationText: string; dropText: string }
> = {
  heating: {
    label: 'Heizung (DIN 18380)',
    rule: '1,3 × Betriebsdruck, mindestens Betriebsdruck + 1 bar',
    durationText: '2 h',
    dropText: 'max. 0,2 bar Druckabfall, keine Leckage sichtbar',
  },
  drinkingA: {
    label: 'Trinkwasser – Verfahren A (DIN EN 806-4, Metall)',
    rule: '1,1 × zul. Betriebsdruck (MDP), formstabile/metallene Rohre',
    durationText: '10 min',
    dropText: '0,0 bar (kein Druckabfall, keine Leckage sichtbar)',
  },
  drinkingB: {
    label: 'Trinkwasser – Verfahren B (DIN EN 806-4, Kunststoff/Verbund)',
    rule: '1,1 × zul. Betriebsdruck (MDP), Vorprüfung + Hauptprüfung',
    durationText: 'Vorprüfung 30 min (nach 10 min nachpumpen) + Hauptprüfung 120 min',
    dropText: 'Vorprüfung max. 0,6 bar · Hauptprüfung max. 0,2 bar',
  },
  ufh: {
    label: 'Fußbodenheizung (DIN EN 1264-4)',
    rule: '2 × Betriebsdruck, mindestens 6 bar (DIN EN 1264-4)',
    durationText: '2 h (während Estricheinbau aufrechterhalten)',
    dropText: 'max. 0,2 bar Druckabfall, Herstellerangaben beachten',
  },
};

export const PRESSURE_TEST_SYSTEM_IDS = Object.keys(PRESSURE_TEST_SYSTEMS) as PressureTestSystem[];

export interface PressureTestResult {
  testPressureBar: number;
  rule: string;
  durationText: string;
  dropText: string;
}

export function calculatePressureTest(
  system: PressureTestSystem,
  operatingBar: number
): PressureTestResult {
  const s = PRESSURE_TEST_SYSTEMS[system];
  if (!s) throw new Error('Unbekanntes System.');
  if (!Number.isFinite(operatingBar) || operatingBar <= 0)
    throw new Error('Betriebsdruck muss größer als 0 bar sein.');
  let p: number;
  if (system === 'heating') p = Math.max(1.3 * operatingBar, operatingBar + 1);
  else if (system === 'drinkingA' || system === 'drinkingB') p = 1.1 * operatingBar;
  else p = Math.max(2 * operatingBar, 6);
  return {
    testPressureBar: Number(p.toFixed(6)),
    rule: s.rule,
    durationText: s.durationText,
    dropText: s.dropText,
  };
}
