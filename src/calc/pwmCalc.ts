/** PWM: Periodendauer, Schaltzeiten und Mittelspannung. Reine Rechenlogik. */

export interface PwmResult {
  periodMs: number;
  onMs: number;
  offMs: number;
  avgVoltage: number;
}

export function calculatePwm(peakV: number, frequencyHz: number, dutyPercent: number): PwmResult {
  if (!Number.isFinite(peakV) || peakV <= 0)
    throw new Error('Spitzenspannung muss größer als 0 V sein.');
  if (!Number.isFinite(frequencyHz) || frequencyHz <= 0)
    throw new Error('Frequenz muss größer als 0 Hz sein.');
  if (!Number.isFinite(dutyPercent) || dutyPercent < 0 || dutyPercent > 100)
    throw new Error('Tastgrad muss zwischen 0 und 100 % liegen.');
  const periodMs = 1000 / frequencyHz;
  const onMs = (periodMs * dutyPercent) / 100;
  return { periodMs, onMs, offMs: periodMs - onMs, avgVoltage: (peakV * dutyPercent) / 100 };
}

/**
 * Stützpunkte einer Rechteckkurve über zwei Perioden (x in ms). Die Flanken
 * haben eine kleine Breite, damit ein Linienzug ohne Sprungstellen gezeichnet werden kann.
 */
export function pwmWaveform(
  peakV: number,
  periodMs: number,
  dutyPercent: number,
  periods = 2
): { x: number; y: number }[] {
  const on = (periodMs * dutyPercent) / 100;
  const edge = Math.min(periodMs * 0.004, on * 0.25, (periodMs - on) * 0.25);
  const pts: { x: number; y: number }[] = [];
  for (let k = 0; k < periods; k++) {
    const t0 = k * periodMs;
    if (dutyPercent >= 100) {
      pts.push({ x: t0, y: peakV }, { x: t0 + periodMs, y: peakV });
    } else if (dutyPercent <= 0) {
      pts.push({ x: t0, y: 0 }, { x: t0 + periodMs, y: 0 });
    } else {
      if (k === 0) {
        pts.push({ x: t0, y: peakV });
      } else {
        pts.push({ x: t0, y: 0 }, { x: t0 + edge, y: peakV });
      }
      pts.push(
        { x: t0 + on, y: peakV },
        { x: t0 + on + edge, y: 0 },
        { x: t0 + periodMs, y: 0 }
      );
    }
  }
  return pts;
}
