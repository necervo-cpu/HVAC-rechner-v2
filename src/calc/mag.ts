/**
 * Membran-Druckausdehnungsgefäß (MAG) für Heizungsanlagen
 * nach DIN EN 12828 / VDI 4708 (vereinfachtes Verfahren).
 */

export type MagMedium = 'water' | 'glycol_30';

/** Stützpunkte (Temperatur in °C → Ausdehnungsfaktor n in %) */
const EXPANSION_TABLES: Record<MagMedium, readonly (readonly [number, number])[]> = {
  water: [
    [40, 0.75],
    [50, 1.18],
    [55, 1.43],
    [60, 1.69],
    [70, 2.27],
    [80, 2.9],
    [90, 3.59],
    [100, 4.34],
  ],
  glycol_30: [
    [40, 1.5],
    [50, 2.1],
    [55, 2.45],
    [60, 2.8],
    [70, 3.5],
    [80, 4.25],
    [90, 5.0],
    [100, 5.8],
  ],
};

export const MAG_STANDARD_SIZES_L = [
  8, 12, 18, 25, 35, 50, 80, 100, 140, 200, 250, 300, 400, 500, 600, 800, 1000,
] as const;

export const MAG_MIN_TEMP_C = 30;
export const MAG_MAX_TEMP_C = 100;

export const SAFETY_VALVE_TOO_SMALL_MESSAGE = 'Sicherheitsventil zu klein für die statische Höhe';

export interface MagInput {
  /** Anlagenvolumen V_A in l */
  volumeL: number;
  /** Maximale Systemtemperatur t_max in °C (30–100) */
  maxTempC: number;
  /** Statische Höhe h_stat in m */
  staticHeightM: number;
  /** Ansprechdruck Sicherheitsventil p_SV in bar (Überdruck) */
  safetyValveBar: number;
  medium: MagMedium;
  /** Optional: Aufschlag auf p_st für den Vordruck p_0 in bar (Standard 0,3) */
  prePressureOffsetBar?: number;
  /** Optional: Mindest-Vordruck p_0 in bar (Standard 1,0) */
  minPrePressureBar?: number;
  /** Optional: Aufschlag auf p_0 für den Fülldruck p_F in bar (Standard 0,3) */
  fillPressureOffsetBar?: number;
}

export const MAG_DEFAULT_PRE_PRESSURE_OFFSET_BAR = 0.3;
export const MAG_DEFAULT_MIN_PRE_PRESSURE_BAR = 1.0;
export const MAG_DEFAULT_FILL_PRESSURE_OFFSET_BAR = 0.3;

export interface MagResult {
  /** Ausdehnungsfaktor n in % */
  expansionPercent: number;
  /** Ausdehnungsvolumen V_e in l */
  expansionVolumeL: number;
  /** Wasservorlage V_v in l */
  waterSealL: number;
  /** Statischer Druck p_st in bar */
  staticPressureBar: number;
  /** MAG-Vordruck p_0 in bar (stickstoffseitig) */
  precharge: number;
  /** Anlagen-Fülldruck p_F in bar (kalt) */
  fillPressureBar: number;
  /** Enddruck p_e in bar */
  finalPressureBar: number;
  /** Druckfaktor DF = (p_e + 1) / (p_e − p_0) */
  pressureFactor: number;
  /** Mindest-Nennvolumen V_n,min in l */
  minNominalVolumeL: number;
  /** Nächstgrößere Standardgröße in l, `null` wenn größer als die größte Standardgröße */
  nominalSizeL: number | null;
}

/**
 * Ausdehnungsfaktor n in % mit linearer Interpolation zwischen den Stützpunkten.
 * Unter 40 °C wird der Wert bei 40 °C angesetzt (konservativ, Gefäß eher größer).
 */
export function expansionFactorPercent(medium: MagMedium, tempC: number): number {
  const table = EXPANSION_TABLES[medium];
  if (!table) {
    throw new Error(`Unbekanntes Medium: ${String(medium)}`);
  }
  if (!Number.isFinite(tempC)) {
    throw new Error('Temperatur muss eine Zahl sein.');
  }

  const first = table[0];
  const last = table[table.length - 1];
  if (tempC <= first[0]) return first[1];
  if (tempC >= last[0]) return last[1];

  for (let i = 1; i < table.length; i++) {
    const [t1, n1] = table[i];
    if (tempC <= t1) {
      const [t0, n0] = table[i - 1];
      return n0 + ((tempC - t0) / (t1 - t0)) * (n1 - n0);
    }
  }
  return last[1];
}

export function findNextStandardMagSize(minVolumeL: number): number | null {
  return MAG_STANDARD_SIZES_L.find((size) => size >= minVolumeL) ?? null;
}

function requirePositive(value: number, message: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(message);
  }
}

export function calculateMag(input: MagInput): MagResult {
  const { volumeL, maxTempC, staticHeightM, safetyValveBar, medium } = input;
  const prePressureOffsetBar = input.prePressureOffsetBar ?? MAG_DEFAULT_PRE_PRESSURE_OFFSET_BAR;
  const minPrePressureBar = input.minPrePressureBar ?? MAG_DEFAULT_MIN_PRE_PRESSURE_BAR;
  const fillPressureOffsetBar = input.fillPressureOffsetBar ?? MAG_DEFAULT_FILL_PRESSURE_OFFSET_BAR;

  if (!Number.isFinite(prePressureOffsetBar) || prePressureOffsetBar < 0) {
    throw new Error('Vordruck-Aufschlag darf nicht negativ sein.');
  }
  if (!Number.isFinite(minPrePressureBar) || minPrePressureBar <= 0) {
    throw new Error('Mindest-Vordruck muss größer als 0 sein.');
  }
  if (!Number.isFinite(fillPressureOffsetBar) || fillPressureOffsetBar < 0) {
    throw new Error('Fülldruck-Aufschlag darf nicht negativ sein.');
  }

  requirePositive(volumeL, 'Anlagenvolumen muss größer als 0 sein.');
  if (!Number.isFinite(staticHeightM) || staticHeightM < 0) {
    throw new Error('Statische Höhe darf nicht negativ sein.');
  }
  requirePositive(safetyValveBar, 'Ansprechdruck des Sicherheitsventils muss größer als 0 sein.');
  if (!Number.isFinite(maxTempC) || maxTempC < MAG_MIN_TEMP_C || maxTempC > MAG_MAX_TEMP_C) {
    throw new Error(
      `Maximale Temperatur muss zwischen ${MAG_MIN_TEMP_C} und ${MAG_MAX_TEMP_C} °C liegen.`
    );
  }

  const expansionPercent = expansionFactorPercent(medium, maxTempC);
  const expansionVolumeL = (volumeL * expansionPercent) / 100;
  const waterSealL = Math.max(0.005 * volumeL, 3);

  const staticPressureBar = staticHeightM / 10;
  const precharge = Math.max(staticPressureBar + prePressureOffsetBar, minPrePressureBar);
  const fillPressureBar = precharge + fillPressureOffsetBar;
  const finalPressureBar = safetyValveBar <= 5 ? safetyValveBar - 0.5 : safetyValveBar * 0.9;

  if (finalPressureBar <= precharge) {
    throw new Error(SAFETY_VALVE_TOO_SMALL_MESSAGE);
  }
  if (finalPressureBar <= fillPressureBar) {
    throw new Error(
      'Enddruck p_e liegt nicht über dem kalten Fülldruck p_F (Sicherheitsventil zu klein oder Druckaufschläge zu hoch).'
    );
  }

  const pressureFactor = (finalPressureBar + 1) / (finalPressureBar - precharge);
  const minNominalVolumeL = (expansionVolumeL + waterSealL) * pressureFactor;

  return {
    expansionPercent,
    expansionVolumeL,
    waterSealL,
    staticPressureBar,
    precharge,
    fillPressureBar,
    finalPressureBar,
    pressureFactor,
    minNominalVolumeL,
    nominalSizeL: findNextStandardMagSize(minNominalVolumeL),
  };
}
