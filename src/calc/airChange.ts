/** Luftwechselrate und Volumenstrom. Reine Rechenlogik. */

export type AirChangeMode = 'flow' | 'rate';

export interface AirChangeInput {
  mode: AirChangeMode;
  areaM2: number;
  heightM: number;
  /** Luftwechselrate in 1/h (Modus `flow`) */
  rate?: number;
  /** Volumenstrom in m³/h (Modus `rate`) */
  flowM3h?: number;
}

export interface AirChangeResult {
  mode: AirChangeMode;
  volumeM3: number;
  rate: number;
  flowM3h: number;
}

function positive(value: number | undefined, message: string): number {
  if (value === undefined || !Number.isFinite(value) || value <= 0) throw new Error(message);
  return value;
}

export function calculateAirChange(input: AirChangeInput): AirChangeResult {
  const area = positive(input.areaM2, 'Raumfläche muss größer als 0 m² sein.');
  const height = positive(input.heightM, 'Raumhöhe muss größer als 0 m sein.');
  const volumeM3 = area * height;

  if (input.mode === 'flow') {
    const rate = positive(input.rate, 'Luftwechselrate muss größer als 0 sein.');
    return { mode: 'flow', volumeM3, rate, flowM3h: volumeM3 * rate };
  }
  const flowM3h = positive(input.flowM3h, 'Volumenstrom muss größer als 0 m³/h sein.');
  return { mode: 'rate', volumeM3, rate: flowM3h / volumeM3, flowM3h };
}
