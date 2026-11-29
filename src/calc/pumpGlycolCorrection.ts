/**
 * Glykol- und Viskositäts-Korrektur für Kreiselpumpen. Reine Rechenlogik.
 * Stoffwerte: Ethylenglykol-Wasser-Gemische (Praxis-Näherung, linear interpoliert).
 * Korrektur: einfache Näherung für Umwälzpumpen, kein Ersatz für Herstellerdaten.
 */

export const GLYCOL_PERCENTS = [0, 20, 30, 40, 50] as const;
export const TEMPS_C = [-10, 0, 10, 20] as const;

/** Dichte in kg/l, Zeilen = Glykolanteil, Spalten = Temperatur */
const DENSITY: readonly (readonly number[])[] = [
  [0.998, 0.9998, 0.9997, 0.9982],
  [1.029, 1.028, 1.027, 1.025],
  [1.041, 1.04, 1.039, 1.037],
  [1.054, 1.0525, 1.051, 1.049],
  [1.0665, 1.065, 1.063, 1.061],
];

/** Dynamische Viskosität in mPa·s */
const VISCOSITY: readonly (readonly number[])[] = [
  [2.6, 1.79, 1.31, 1.0],
  [4.8, 3.4, 2.5, 1.9],
  [8.0, 5.3, 3.7, 2.7],
  [12, 7.6, 5.2, 3.7],
  [19, 11.8, 7.8, 5.3],
];

/** Wasser bei 20 °C als Bezug der Pumpen-Nennwerte */
export const WATER_DENSITY = 0.9982;
export const WATER_VISCOSITY_KIN = 1.0 / 0.9982; // mm²/s

/** Typischer Gefrierpunkt von Ethylenglykol-Wasser in °C je Stützstelle (0, 20, 30, 40, 50 %) */
const FREEZE_POINTS_C = [0, -8.5, -15, -24, -36] as const;

export function freezingPointC(glycolPercent: number): number {
  const [g0, g1, gt] = bracket(GLYCOL_PERCENTS, glycolPercent);
  return FREEZE_POINTS_C[g0] + (FREEZE_POINTS_C[g1] - FREEZE_POINTS_C[g0]) * gt;
}

function bracket(axis: readonly number[], v: number): [number, number, number] {
  for (let i = 0; i < axis.length - 1; i++) {
    if (v <= axis[i + 1]) return [i, i + 1, (v - axis[i]) / (axis[i + 1] - axis[i])];
  }
  return [axis.length - 2, axis.length - 1, 1];
}

function bilinear(table: readonly (readonly number[])[], glycol: number, tempC: number): number {
  const [g0, g1, gt] = bracket(GLYCOL_PERCENTS, glycol);
  const [t0, t1, tt] = bracket(TEMPS_C, tempC);
  const a = table[g0][t0] + (table[g0][t1] - table[g0][t0]) * tt;
  const b = table[g1][t0] + (table[g1][t1] - table[g1][t0]) * tt;
  return a + (b - a) * gt;
}

export interface GlycolInput {
  flowM3h: number;
  headM: number;
  powerW: number;
  glycolPercent: number;
  tempC: number;
}

export interface GlycolResult {
  densityKgL: number;
  viscosityMpas: number;
  kinematicMm2s: number;
  /** Korrekturfaktoren */
  cQ: number;
  cH: number;
  cEta: number;
  flowM3h: number;
  headM: number;
  powerW: number;
  powerChangePercent: number;
}

export function calculateGlycolCorrection(i: GlycolInput): GlycolResult {
  if (![i.flowM3h, i.headM, i.powerW].every((v) => Number.isFinite(v) && v > 0))
    throw new Error('Nennwerte der Pumpe müssen größer als 0 sein.');
  if (!Number.isFinite(i.glycolPercent) || i.glycolPercent < 0 || i.glycolPercent > 50)
    throw new Error('Glykolanteil zwischen 0 und 50 % eingeben.');
  if (!Number.isFinite(i.tempC) || i.tempC < -10 || i.tempC > 20)
    throw new Error('Medientemperatur zwischen −10 und +20 °C eingeben.');
  const freezeC = freezingPointC(i.glycolPercent);
  if (i.tempC < freezeC - 1e-9) {
    throw new Error(
      `Gemisch (${i.glycolPercent} % Glykol) gefriert unter ca. ${freezeC.toFixed(1).replace('.', ',')} °C.`
    );
  }

  const densityKgL = bilinear(DENSITY, i.glycolPercent, i.tempC);
  const viscosityMpas = bilinear(VISCOSITY, i.glycolPercent, i.tempC);
  const kinematicMm2s = viscosityMpas / densityKgL;
  const excess = Math.max(0, kinematicMm2s - WATER_VISCOSITY_KIN);
  const cH = Math.max(0.8, 1 - 0.008 * excess);
  const cQ = cH;
  const cEta = Math.max(0.5, 1 - 0.035 * excess);
  const powerW = (i.powerW * (densityKgL / WATER_DENSITY) * cQ * cH) / cEta;
  return {
    densityKgL,
    viscosityMpas,
    kinematicMm2s,
    cQ,
    cH,
    cEta,
    flowM3h: i.flowM3h * cQ,
    headM: i.headM * cH,
    powerW,
    powerChangePercent: (powerW / i.powerW - 1) * 100,
  };
}
