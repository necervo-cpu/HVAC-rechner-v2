/**
 * § 14a EnWG: garantierte Mindestleistung bei Dimmung nach BNetzA-Festlegung
 * BK6-22-300 (EMS-Steuerung mit Gleichzeitigkeitsfaktor und WP-Skalierung > 11 kW).
 * Reine Rechenlogik.
 */

export const MIN_POWER_PER_UNIT_KW = 4.2;
export const HEAT_PUMP_SCALE_FACTOR = 0.4;
export const GRID_VOLTAGE_V = 400;
export const MAX_UNITS = 9;
/** WP-Anschlussleistung, ab der mit 0,4 × P_WP skaliert wird (BK6-22-300) */
export const LARGE_HEAT_PUMP_KW = 11;

const GZF: Record<number, number> = {
  1: 1,
  2: 0.8,
  3: 0.75,
  4: 0.7,
  5: 0.65,
  6: 0.6,
  7: 0.55,
  8: 0.5,
  9: 0.45,
};

export function simultaneityFactor(n: number): number {
  if (!Number.isInteger(n) || n < 1)
    throw new Error('Anzahl steuerbarer Verbrauchseinrichtungen muss mindestens 1 sein.');
  return GZF[Math.min(n, MAX_UNITS)];
}

export interface Enwg14aResult {
  units: number;
  gzf: number;
  minPowerKw: number;
  /** Strom je Phase bei 400 V, 3~ */
  currentPerPhaseA: number;
  largeHeatPump: boolean;
}

export function calculateEnwg14a(units: number, heatPumpKw?: number): Enwg14aResult {
  const gzf = simultaneityFactor(units);
  if (heatPumpKw !== undefined && (!Number.isFinite(heatPumpKw) || heatPumpKw < 0)) {
    throw new Error('WP-Anschlussleistung darf nicht negativ sein.');
  }
  const largeHeatPump = heatPumpKw !== undefined && heatPumpKw > LARGE_HEAT_PUMP_KW;
  const baseKw = largeHeatPump
    ? Math.max(MIN_POWER_PER_UNIT_KW, heatPumpKw * HEAT_PUMP_SCALE_FACTOR)
    : MIN_POWER_PER_UNIT_KW;
  const minPowerKw = baseKw + (units - 1) * gzf * MIN_POWER_PER_UNIT_KW;
  return {
    units,
    gzf,
    minPowerKw,
    currentPerPhaseA: (minPowerKw * 1000) / (Math.sqrt(3) * GRID_VOLTAGE_V),
    largeHeatPump,
  };
}
