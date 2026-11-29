/** 3-Punkt-Stellventil: Stellung nach Impulsdauer. Reine Rechenlogik. */

export type ActuatorDirection = 'open' | 'close';

export interface ActuatorPositionResult {
  /** Neue Stellung in % (0–100 begrenzt) */
  positionPercent: number;
  /** Tatsächliche Wegänderung in % (nach Begrenzung, mit Vorzeichen) */
  deltaPercent: number;
  /** Ungebremste Wegänderung in % */
  requestedDeltaPercent: number;
  limited: boolean;
}

export function calculateActuatorPosition(
  totalRuntimeS: number,
  startPercent: number,
  impulseS: number,
  direction: ActuatorDirection
): ActuatorPositionResult {
  if (!Number.isFinite(totalRuntimeS) || totalRuntimeS <= 0)
    throw new Error('Gesamtlaufzeit muss größer als 0 s sein.');
  if (!Number.isFinite(startPercent) || startPercent < 0 || startPercent > 100)
    throw new Error('Startposition muss zwischen 0 und 100 % liegen.');
  if (!Number.isFinite(impulseS) || impulseS < 0)
    throw new Error('Impulsdauer darf nicht negativ sein.');
  const requestedDeltaPercent = (impulseS / totalRuntimeS) * 100 * (direction === 'open' ? 1 : -1);
  const positionPercent = Math.min(100, Math.max(0, startPercent + requestedDeltaPercent));
  return {
    positionPercent,
    deltaPercent: positionPercent - startPercent,
    requestedDeltaPercent,
    limited: Math.abs(positionPercent - (startPercent + requestedDeltaPercent)) > 1e-9,
  };
}
