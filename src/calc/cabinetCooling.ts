/** Schaltschrank-Wärmebilanz (vereinfacht nach IEC 60890). Reine Rechenlogik. */

export type Installation = 'freestanding' | 'wall' | 'row';

export const INSTALLATION_LABELS: Record<Installation, string> = {
  freestanding: 'Freistehend',
  wall: 'Wandmontage',
  row: 'Anreihung',
};

/** Oberflächenfaktoren b nach IEC 60890: frei = 0,9, verdeckt = 0,5; Decke frei = 1,4 */
const B_FREE = 0.9;
const B_COVERED = 0.5;
const B_TOP = 1.4;
export const HEAT_TRANSFER_W_PER_M2K = 5.5;
export const FAN_CONSTANT = 3.1;

export interface CabinetInput {
  heightMm: number;
  widthMm: number;
  depthMm: number;
  lossW: number;
  maxInnerC: number;
  ambientC: number;
  installation: Installation;
}

export interface CabinetResult {
  effectiveAreaM2: number;
  deltaT: number;
  ownDissipationW: number;
  /** Fehlende Wärmeabfuhr, 0 wenn die Eigenabfuhr reicht */
  excessW: number;
  fanFlowM3h: number;
  fanNeeded: boolean;
}

/** Effektive Oberfläche A in m² (Boden bleibt unberücksichtigt). */
export function effectiveSurfaceM2(
  heightMm: number,
  widthMm: number,
  depthMm: number,
  installation: Installation
): number {
  const h = heightMm / 1000;
  const w = widthMm / 1000;
  const d = depthMm / 1000;
  const top = w * d * B_TOP;
  const front = h * w * B_FREE;
  const rear = h * w * (installation === 'wall' ? B_COVERED : B_FREE);
  const sideB = installation === 'row' ? B_COVERED : B_FREE;
  const sides = 2 * h * d * sideB;
  return top + front + rear + sides;
}

export function requiredFanFlow(lossW: number, ownDissipationW: number, deltaT: number): number {
  if (lossW <= ownDissipationW) return 0;
  return (FAN_CONSTANT * (lossW - ownDissipationW)) / deltaT;
}

export function calculateCabinetCooling(input: CabinetInput): CabinetResult {
  const { heightMm, widthMm, depthMm, lossW, maxInnerC, ambientC, installation } = input;
  for (const v of [heightMm, widthMm, depthMm]) {
    if (!Number.isFinite(v) || v <= 0) throw new Error('Schrankmaße müssen größer als 0 mm sein.');
  }
  if (!(installation in INSTALLATION_LABELS)) throw new Error('Unbekannte Aufstellungsart.');
  if (!Number.isFinite(lossW) || lossW <= 0)
    throw new Error('Verlustleistung muss größer als 0 W sein.');
  if (![maxInnerC, ambientC].every(Number.isFinite)) throw new Error('Temperaturen ungültig.');
  if (maxInnerC <= ambientC)
    throw new Error(
      'Max. Innentemperatur muss über der Umgebungstemperatur liegen, sonst ist ein Kühlgerät nötig.'
    );

  const deltaT = maxInnerC - ambientC;
  const effectiveAreaM2 = effectiveSurfaceM2(heightMm, widthMm, depthMm, installation);
  const ownDissipationW = HEAT_TRANSFER_W_PER_M2K * effectiveAreaM2 * deltaT;
  const fanFlowM3h = requiredFanFlow(lossW, ownDissipationW, deltaT);
  return {
    effectiveAreaM2,
    deltaT,
    ownDissipationW,
    excessW: Math.max(0, lossW - ownDissipationW),
    fanFlowM3h,
    fanNeeded: lossW > ownDissipationW,
  };
}
