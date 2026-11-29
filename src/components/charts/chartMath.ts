/** Reine Hilfsfunktionen für die SVG-Charts (ohne React, testbar). */

export interface NiceAxis {
  ticks: number[];
  min: number;
  max: number;
}

function niceStep(rawStep: number): number {
  const exp = Math.floor(Math.log10(rawStep));
  const frac = rawStep / 10 ** exp;
  const nice = frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 2.5 ? 2.5 : frac <= 5 ? 5 : 10;
  return nice * 10 ** exp;
}

/** Runde Achsenteilung: Domain wird auf Vielfache der Schrittweite erweitert. */
export function niceTicks(min: number, max: number, target = 4): NiceAxis {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { ticks: [0, 1], min: 0, max: 1 };
  if (max < min) [min, max] = [max, min];
  if (max === min) {
    const pad = min === 0 ? 1 : Math.abs(min) * 0.1;
    min -= pad;
    max += pad;
  }
  const step = niceStep((max - min) / Math.max(1, target));
  const lo = Math.floor(min / step + 1e-9) * step;
  const hi = Math.ceil(max / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let v = lo, i = 0; v <= hi + step * 1e-9 && i < 50; v += step, i++) {
    ticks.push(Number(v.toPrecision(12)));
  }
  return { ticks, min: lo, max: hi };
}

/** Logarithmische Achse: Ticks auf Zehnerpotenzen. */
export function niceLogTicks(min: number, max: number): NiceAxis {
  const lo = Math.floor(Math.log10(Math.max(min, 1e-9)));
  let hi = Math.ceil(Math.log10(Math.max(max, 1e-9)));
  if (hi === lo) hi = lo + 1;
  const ticks: number[] = [];
  for (let e = lo; e <= hi; e++) ticks.push(10 ** e);
  return { ticks, min: 10 ** lo, max: 10 ** hi };
}

/** Lineare Abbildung `domain → range` (Umkehr der Richtung möglich). */
export function linearScale(d0: number, d1: number, r0: number, r1: number): (v: number) => number {
  const span = d1 - d0;
  return (v) => (!Number.isFinite(v) || span === 0 ? r0 : r0 + ((v - d0) / span) * (r1 - r0));
}

export function logScale(d0: number, d1: number, r0: number, r1: number): (v: number) => number {
  if (!Number.isFinite(d0) || !Number.isFinite(d1) || d0 <= 0 || d1 <= 0) return () => r0;
  const l0 = Math.log10(d0);
  const l1 = Math.log10(d1);
  return (v) =>
    !Number.isFinite(v) || v <= 0 || l1 === l0
      ? r0
      : r0 + ((Math.log10(Math.max(v, 1e-9)) - l0) / (l1 - l0)) * (r1 - r0);
}

export function pathFromPoints(points: readonly { x: number; y: number }[]): string {
  return points
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ');
}

/** Deutsche Zahl für Achsen: kurz, ohne überflüssige Nullen, große Werte mit k. */
export function formatAxis(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const abs = Math.abs(value);
  if (abs >= 10000) return `${String(Number((value / 1000).toPrecision(3))).replace('.', ',')}k`;
  const digits = abs >= 100 ? 0 : abs >= 10 ? 1 : 2;
  return String(Number(value.toFixed(digits)))
    .replace('.', ',')
    .replace('-', '−');
}

/** Anteil von `value` zwischen `min` und `max` in Prozent, auf 0–100 begrenzt. */
export function percentOf(value: number, min: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(min) || !Number.isFinite(max) || max === min)
    return 0;
  return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
}
