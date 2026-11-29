/** Druck-Temperatur-Zusammenhang (Sättigung) für Kältemittel. Reine Rechenlogik. */
import { PT_DATA, PT_TEMPS_C } from './ptData';

export type PtRefrigerantId = keyof typeof PT_DATA;
export type PtMode = 'pressureToTemp' | 'tempToPressure';
/** Taupunkt (Dampf, Verdampferseite) oder Siedepunkt (Flüssigkeit, Verflüssigerseite) */
export type PtSide = 'dew' | 'bubble';

export const PT_REFRIGERANTS: readonly { id: PtRefrigerantId; glide: boolean }[] = [
  { id: 'R32', glide: false },
  { id: 'R410A', glide: false },
  { id: 'R454B', glide: true },
  { id: 'R290', glide: false },
  { id: 'R134a', glide: false },
  { id: 'R404A', glide: true },
  { id: 'R407C', glide: true },
];

export const ATMOSPHERIC_BAR = 1.013;
export const PT_MIN_C = PT_TEMPS_C[0];
export const PT_MAX_C = PT_TEMPS_C[PT_TEMPS_C.length - 1];

function series(id: PtRefrigerantId, side: PtSide): readonly number[] {
  const data = PT_DATA[id];
  if (!data) throw new Error('Unbekanntes Kältemittel.');
  return data[side];
}

/** Absolutdruck in bar bei Temperatur (Interpolation von ln p im 5-K-Raster). */
export function pressureAbsBar(id: PtRefrigerantId, tempC: number, side: PtSide = 'dew'): number {
  if (!Number.isFinite(tempC) || tempC < PT_MIN_C || tempC > PT_MAX_C) {
    throw new Error(`Temperatur zwischen ${PT_MIN_C} und ${PT_MAX_C} °C eingeben.`);
  }
  const p = series(id, side);
  const idx = (tempC - PT_MIN_C) / 5;
  const lo = Math.min(Math.floor(idx + 1e-9), p.length - 2);
  const frac = idx - lo;
  return Math.exp(Math.log(p[lo]) + (Math.log(p[lo + 1]) - Math.log(p[lo])) * frac);
}

export function temperatureC(
  id: PtRefrigerantId,
  pressureAbs: number,
  side: PtSide = 'dew'
): number {
  const p = series(id, side);
  if (!Number.isFinite(pressureAbs) || pressureAbs < p[0] || pressureAbs > p[p.length - 1]) {
    throw new Error(
      `Druck außerhalb des Bereichs (${(p[0] - ATMOSPHERIC_BAR).toFixed(1).replace('.', ',')} bis ${(p[p.length - 1] - ATMOSPHERIC_BAR).toFixed(1).replace('.', ',')} bar Überdruck).`
    );
  }
  let i = 0;
  while (i < p.length - 2 && pressureAbs > p[i + 1]) i++;
  const frac = (Math.log(pressureAbs) - Math.log(p[i])) / (Math.log(p[i + 1]) - Math.log(p[i]));
  return PT_TEMPS_C[i] + frac * 5;
}

export interface PtResult {
  tempC: number;
  /** Überdruck in bar (bezogen auf 1,013 bar) */
  gaugeBar: number;
  absBar: number;
  glide: boolean;
}

export function ptFromTemperature(
  id: PtRefrigerantId,
  tempC: number,
  side: PtSide = 'dew'
): PtResult {
  const abs = pressureAbsBar(id, tempC, side);
  return { tempC, absBar: abs, gaugeBar: abs - ATMOSPHERIC_BAR, glide: isGlide(id) };
}

export function ptFromGauge(id: PtRefrigerantId, gaugeBar: number, side: PtSide = 'dew'): PtResult {
  const abs = gaugeBar + ATMOSPHERIC_BAR;
  return { tempC: temperatureC(id, abs, side), absBar: abs, gaugeBar, glide: isGlide(id) };
}

export function isGlide(id: PtRefrigerantId): boolean {
  return PT_REFRIGERANTS.find((r) => r.id === id)?.glide ?? false;
}

/** Sinnvoller Überdruck-Bereich für Schieberegler (bar ü), auf 0,1 gerundet. */
export function gaugeRangeBar(id: PtRefrigerantId, side: PtSide = 'dew'): [number, number] {
  const p = series(id, side);
  return [
    Math.ceil((p[0] - ATMOSPHERIC_BAR) * 10) / 10,
    Math.floor((p[p.length - 1] - ATMOSPHERIC_BAR) * 10) / 10,
  ];
}
