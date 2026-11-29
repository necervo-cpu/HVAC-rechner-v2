/** NPSH- und Kavitations-Check für Kreiselpumpen. Reine Rechenlogik. */

export type NpshStatus = 'ok' | 'warn' | 'critical';

/** Atmosphärendruck auf Meereshöhe in bar (absolut). */
export const P_ATM_BAR = 1.013;
/** Standard-Umrechnung bar → m Wassersäule bei 4 °C */
export const M_PER_BAR = 10.197;
/** Sicherheitszuschlag auf NPSH erforderlich in m */
export const NPSH_MARGIN_M = 0.5;

const GRAVITY = 9.80665;
const WATER_DENSITY_TABLE: readonly (readonly [number, number])[] = [
  [10, 999.7],
  [20, 998.2],
  [40, 992.2],
  [60, 983.2],
  [80, 971.8],
  [90, 965.3],
  [100, 958.4],
  [110, 951.0],
];

/** Wasserdichte ρ(T) in kg/m³ (linear interpoliert, 10–110 °C). */
export function waterDensityKgM3(tempC: number): number {
  if (!Number.isFinite(tempC) || tempC < 10 || tempC > 110)
    throw new Error('Medientemperatur zwischen 10 und 110 °C eingeben.');
  for (let i = 0; i < WATER_DENSITY_TABLE.length - 1; i++) {
    const [t1, r1] = WATER_DENSITY_TABLE[i];
    const [t2, r2] = WATER_DENSITY_TABLE[i + 1];
    if (tempC >= t1 && tempC <= t2) {
      return r1 + ((tempC - t1) / (t2 - t1)) * (r2 - r1);
    }
  }
  return WATER_DENSITY_TABLE[WATER_DENSITY_TABLE.length - 1][1];
}

/** Dampfdruck von Wasser in bar (absolut), Antoine-Gleichung. Gültig 10 bis 110 °C. */
export function vaporPressureBar(tempC: number): number {
  if (!Number.isFinite(tempC) || tempC < 10 || tempC > 110)
    throw new Error('Medientemperatur zwischen 10 und 110 °C eingeben.');
  const mmHg =
    tempC <= 100
      ? 10 ** (8.07131 - 1730.63 / (233.426 + tempC))
      : 10 ** (8.14019 - 1810.94 / (244.485 + tempC));
  return (mmHg * 133.322) / 100000;
}

export interface NpshInput {
  /** Zulauf-/Systemdruck in bar Überdruck */
  inletBarG: number;
  tempC: number;
  /** Geodätische Zulaufhöhe in m, negativ = Saugbetrieb */
  heightM: number;
  /** Saugleitungsverlust in m */
  lossM: number;
  /** NPSH erforderlich der Pumpe in m */
  npshReqM: number;
}

export interface NpshResult {
  vaporBar: number;
  npshAvailM: number;
  /** NPSH erforderlich + Sicherheitszuschlag */
  npshTargetM: number;
  reserveM: number;
  status: NpshStatus;
  /** Mindest-Zulaufdruck in bar Überdruck, damit NPSH vorh. = NPSH erf. + 0,5 m */
  minInletBarG: number;
}

export function calculateNpsh(input: NpshInput): NpshResult {
  const { inletBarG, tempC, heightM, lossM, npshReqM } = input;
  if (![inletBarG, heightM, lossM].every(Number.isFinite))
    throw new Error('Bitte gültige Zahlen eingeben.');
  if (inletBarG < -P_ATM_BAR)
    throw new Error('Zulaufdruck darf nicht unter −1,013 bar (absolutes Vakuum) liegen.');
  if (lossM < 0) throw new Error('Saugleitungsverlust darf nicht negativ sein.');
  if (!Number.isFinite(npshReqM) || npshReqM <= 0)
    throw new Error('NPSH erforderlich muss größer als 0 m sein.');
  const vaporBar = vaporPressureBar(tempC);
  const mPerBar = 100000 / (waterDensityKgM3(tempC) * GRAVITY);
  const npshAvailM = (inletBarG + P_ATM_BAR - vaporBar) * mPerBar + heightM - lossM;
  const npshTargetM = npshReqM + NPSH_MARGIN_M;
  let status: NpshStatus = 'ok';
  if (npshAvailM < npshReqM) status = 'critical';
  else if (npshAvailM < npshTargetM) status = 'warn';
  const rawMinInletBarG = (npshTargetM - heightM + lossM) / mPerBar + vaporBar - P_ATM_BAR;
  const minInletBarG = Math.max(vaporBar - P_ATM_BAR, rawMinInletBarG);
  return {
    vaporBar,
    npshAvailM,
    npshTargetM,
    reserveM: npshAvailM - npshTargetM,
    status,
    minInletBarG,
  };
}
