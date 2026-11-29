/**
 * Glykol-Frostschutz: Mischung aus Anlageninhalt und Ziel-Frostschutz.
 * Die Volumenanteile sind praxisnahe Richtwerte (Stützpunkte, dazwischen linear),
 * die Datenblätter des eingesetzten Produkts sind maßgeblich.
 */

export type GlycolType = 'ethylene' | 'propylene';

export const GLYCOL_LABELS: Record<GlycolType, string> = {
  ethylene: 'Ethylenglykol',
  propylene: 'Propylenglykol',
};

/** Frostschutz-Zieltemperaturen in °C */
export const FROST_TARGETS_C = [-10, -15, -20, -25, -30, -35] as const;

/** Volumenanteil Glykol in % je Frostschutz-Zieltemperatur (−10 … −35 °C) */
const VOLUME_PERCENT: Record<GlycolType, readonly number[]> = {
  ethylene: [22, 28, 34, 39, 44, 48],
  propylene: [28, 35, 40, 45, 50, 54],
};

/** Spezifische Wärmekapazität bei 20 °C in kJ/(kg·K) je Vol.-% Glykol (Hersteller-Richtwerte) */
const CP_VOL_PERCENTS = [0, 20, 30, 40, 50, 60] as const;
const CP_TABLE: Record<GlycolType, readonly number[]> = {
  ethylene: [4.18, 3.92, 3.74, 3.55, 3.35, 3.14],
  propylene: [4.18, 3.98, 3.84, 3.68, 3.5, 3.3],
};

function interpolateCp(type: GlycolType, volumePercent: number): number {
  const values = CP_TABLE[type];
  if (volumePercent <= CP_VOL_PERCENTS[0]) return values[0];
  const last = CP_VOL_PERCENTS.length - 1;
  if (volumePercent >= CP_VOL_PERCENTS[last]) return values[last];
  for (let i = 0; i < last; i++) {
    const x0 = CP_VOL_PERCENTS[i];
    const x1 = CP_VOL_PERCENTS[i + 1];
    if (volumePercent <= x1) {
      const t = (volumePercent - x0) / (x1 - x0);
      return values[i] + (values[i + 1] - values[i]) * t;
    }
  }
  return values[last];
}

export function glycolVolumePercent(type: GlycolType, frostC: number): number {
  const table = VOLUME_PERCENT[type];
  if (!table) throw new Error('Unbekannter Glykol-Typ.');
  const first = FROST_TARGETS_C[0];
  const last = FROST_TARGETS_C[FROST_TARGETS_C.length - 1];
  if (!Number.isFinite(frostC) || frostC > first || frostC < last) {
    throw new Error('Frostschutz zwischen −10 und −35 °C wählen.');
  }
  const idx = (first - frostC) / 5;
  const lo = Math.floor(idx + 1e-9);
  const hi = Math.min(lo + 1, table.length - 1);
  const frac = idx - lo;
  return table[lo] + (table[hi] - table[lo]) * frac;
}

export interface GlycolMixResult {
  volumePercent: number;
  glycolL: number;
  waterL: number;
  cpKjPerKgK: number;
}

export function calculateGlycolMix(
  systemVolumeL: number,
  type: GlycolType,
  frostC: number
): GlycolMixResult {
  if (!Number.isFinite(systemVolumeL) || systemVolumeL <= 0)
    throw new Error('Anlageninhalt muss größer als 0 l sein.');
  const volumePercent = glycolVolumePercent(type, frostC);
  const glycolL = (systemVolumeL * volumePercent) / 100;
  return {
    volumePercent,
    glycolL,
    waterL: systemVolumeL - glycolL,
    cpKjPerKgK: interpolateCp(type, volumePercent),
  };
}
