/** Stickstoff-Druckprobe: Temperaturkompensation nach Gay-Lussac. Reine Rechenlogik. */

export const ATM_BAR = 1.013;

export type N2Status = 'ok' | 'warn' | 'critical';

export interface N2PressureResult {
  /** Soll-Überdruck bei T2 in bar */
  targetBar: number;
  /** Differenz Ist − Soll in bar, `null` ohne Messwert */
  deviationBar: number | null;
  /** Bewertung der Abweichung, `null` ohne Messwert */
  status: N2Status | null;
  /** Hinweistext zu Leck oder Temperaturdrift */
  hint: string | null;
}

export function targetPressureBar(p1Bar: number, t1C: number, t2C: number): number {
  return (p1Bar + ATM_BAR) * ((t2C + 273.15) / (t1C + 273.15)) - ATM_BAR;
}

export function calculateN2Pressure(
  p1Bar: number,
  t1C: number,
  t2C: number,
  actualBar: number | null,
  toleranceBar = 0.2
): N2PressureResult {
  if (!Number.isFinite(p1Bar) || p1Bar < 0) throw new Error('Fülldruck darf nicht negativ sein.');
  if (!Number.isFinite(t1C) || t1C <= -273.15)
    throw new Error('Starttemperatur muss über −273,15 °C liegen.');
  if (!Number.isFinite(t2C) || t2C <= -273.15)
    throw new Error('Neue Temperatur muss über −273,15 °C liegen.');
  if (actualBar !== null && (!Number.isFinite(actualBar) || actualBar < 0))
    throw new Error('Gemessener Druck darf nicht negativ sein.');
  if (!Number.isFinite(toleranceBar) || toleranceBar <= 0)
    throw new Error('Toleranz muss größer als 0 bar sein.');
  const targetBar = targetPressureBar(p1Bar, t1C, t2C);
  if (actualBar === null) return { targetBar, deviationBar: null, status: null, hint: null };
  const deviationBar = actualBar - targetBar;
  const abs = Math.abs(deviationBar);
  const status: N2Status =
    abs <= toleranceBar + 1e-9 ? 'ok' : abs <= toleranceBar * 2.5 + 1e-9 ? 'warn' : 'critical';
  const hint =
    status === 'ok'
      ? 'Druck passt zur Temperatur, kein Hinweis auf ein Leck.'
      : deviationBar < 0
        ? 'Druck liegt unter dem Sollwert: Leck wahrscheinlich, Temperaturdrift ist bereits berücksichtigt.'
        : 'Druck liegt über dem Sollwert: Temperatur oder Messwert prüfen.';
  return { targetBar, deviationBar, status, hint };
}
