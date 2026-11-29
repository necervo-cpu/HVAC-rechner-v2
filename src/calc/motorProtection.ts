/** Motor-Nennstrom und Anlaufstrom. Reine Rechenlogik. */

export type MotorGrid = '1ph' | '3ph';
export type StartMethod = 'direct' | 'starDelta' | 'softStart' | 'vfd';

export const START_FACTORS: Record<StartMethod, { label: string; factor: number }> = {
  direct: { label: 'Direkt', factor: 7 },
  starDelta: { label: 'Stern-Dreieck', factor: 2.5 },
  softStart: { label: 'Sanftanlauf', factor: 3.5 },
  vfd: { label: 'Frequenzumrichter', factor: 1.2 },
};

export const GRID_VOLTAGE: Record<MotorGrid, number> = { '1ph': 230, '3ph': 400 };

export interface MotorInput {
  powerKw: number;
  grid: MotorGrid;
  cosPhi: number;
  efficiencyPercent: number;
  start: StartMethod;
}

export interface MotorResult {
  ratedCurrentA: number;
  startCurrentA: number;
  startFactor: number;
  voltageV: number;
}

export function calculateMotor(input: MotorInput): MotorResult {
  const { powerKw, grid, cosPhi, efficiencyPercent, start } = input;
  if (!Number.isFinite(powerKw) || powerKw <= 0)
    throw new Error('Nennleistung muss größer als 0 kW sein.');
  if (!(grid in GRID_VOLTAGE)) throw new Error('Unbekanntes Netz.');
  if (!Number.isFinite(cosPhi) || cosPhi <= 0 || cosPhi > 1)
    throw new Error('cos φ muss zwischen 0 (exklusive) und 1 liegen.');
  if (!Number.isFinite(efficiencyPercent) || efficiencyPercent <= 0 || efficiencyPercent > 100) {
    throw new Error('Wirkungsgrad muss zwischen 0 (exklusive) und 100 % liegen.');
  }
  if (!(start in START_FACTORS)) throw new Error('Unbekannte Anlaufart.');
  if (grid === '1ph' && start === 'starDelta') {
    throw new Error('Stern-Dreieck-Anlauf ist nur im Drehstromnetz (3~ 400 V) möglich.');
  }

  const voltageV = GRID_VOLTAGE[grid];
  const k = grid === '3ph' ? Math.sqrt(3) : 1;
  const ratedCurrentA = (powerKw * 1000) / (k * voltageV * cosPhi * (efficiencyPercent / 100));
  const startFactor = START_FACTORS[start].factor;
  return { ratedCurrentA, startCurrentA: ratedCurrentA * startFactor, startFactor, voltageV };
}
