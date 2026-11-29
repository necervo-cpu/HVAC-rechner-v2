/** Umwälzpumpe auslegen: Förderstrom, Förderhöhe und Regelungsart. Reine Rechenlogik. */

export type CirculatorSystem = 'radiator' | 'ufh' | 'heatpump';
export type HeadMode = 'length' | 'direct';
export type ControlMode = 'proportional' | 'constant' | 'constantCurve';

/** 1 m Wassersäule ≈ 9 810 Pa */
export const PA_PER_METER = 9810;

export interface CirculatorInput {
  powerKw: number;
  deltaTK: number;
  system: CirculatorSystem;
  headMode: HeadMode;
  /** Längster Strang (Vor- und Rücklauf) in m, bei headMode `length` */
  lengthM?: number;
  /** Rohrreibung in Pa/m, Standard 100 */
  rPaPerM?: number;
  /** Zuschlag Formstücke und Ventile in % */
  fittingsPercent?: number;
  /** Direkt eingegebene Förderhöhe in m, bei headMode `direct` */
  headM?: number;
}

export interface CirculatorResult {
  flowM3h: number;
  flowLh: number;
  headM: number;
  controlMode: ControlMode;
  controlLabel: string;
  controlHint: string;
}

export const CONTROL_BY_SYSTEM: Record<
  CirculatorSystem,
  { mode: ControlMode; label: string; hint: string }
> = {
  radiator: {
    mode: 'proportional',
    label: 'Proportionaldruck (Δp-v)',
    hint: 'Heizkörper mit Thermostatventilen: Förderhöhe sinkt mit dem Volumenstrom.',
  },
  ufh: {
    mode: 'constant',
    label: 'Konstantdruck (Δp-c)',
    hint: 'Fußbodenheizung: Differenzdruck bleibt bei Teillast gleich.',
  },
  heatpump: {
    mode: 'constantCurve',
    label: 'Konstantkennlinie (feste Drehzahl)',
    hint: 'Wärmepumpe oder Kesselkreis: konstanter Volumenstrom, feste Drehzahlstufe.',
  },
};

/** V̇ in m³/h = P · 860 / (ΔT · 1000), P in kW, ΔT in K. */
export function flowFromPower(powerKw: number, deltaTK: number): number {
  return (powerKw * 860) / (deltaTK * 1000);
}

export function calculateCirculator(input: CirculatorInput): CirculatorResult {
  const { powerKw, deltaTK, system, headMode } = input;
  const c = CONTROL_BY_SYSTEM[system];
  if (!c) throw new Error('Unbekanntes System.');
  if (!Number.isFinite(powerKw) || powerKw <= 0)
    throw new Error('Heizleistung muss größer als 0 kW sein.');
  if (!Number.isFinite(deltaTK) || deltaTK <= 0 || deltaTK > 40)
    throw new Error('Spreizung muss größer als 0 und höchstens 40 K sein.');

  let headM: number;
  if (headMode === 'direct') {
    const h = input.headM;
    if (h === undefined || !Number.isFinite(h) || h <= 0)
      throw new Error('Förderhöhe muss größer als 0 m sein.');
    headM = h;
  } else {
    const l = input.lengthM;
    const r = input.rPaPerM ?? 100;
    const z = input.fittingsPercent ?? 30;
    if (l === undefined || !Number.isFinite(l) || l <= 0)
      throw new Error('Länge des längsten Strangs muss größer als 0 m sein.');
    if (!Number.isFinite(r) || r <= 0) throw new Error('R-Wert muss größer als 0 Pa/m sein.');
    if (!Number.isFinite(z) || z < 0 || z > 300)
      throw new Error('Zuschlag zwischen 0 und 300 % eingeben.');
    headM = (l * r * (1 + z / 100)) / PA_PER_METER;
  }

  const flowM3h = flowFromPower(powerKw, deltaTK);
  return {
    flowM3h,
    flowLh: flowM3h * 1000,
    headM,
    controlMode: c.mode,
    controlLabel: c.label,
    controlHint: c.hint,
  };
}

/** Anlagenkennlinie H = H_b · (Q / Q_b)² von 0 bis 1,5 · Q_b. */
export function systemCurve(flowM3h: number, headM: number, steps = 16) {
  if (
    !Number.isFinite(flowM3h) ||
    flowM3h <= 0 ||
    !Number.isFinite(headM) ||
    headM < 0 ||
    !Number.isInteger(steps) ||
    steps <= 0
  ) {
    throw new Error('Ungültige Kennlinien-Parameter.');
  }
  const qMax = flowM3h * 1.5;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const q = (qMax * i) / steps;
    return { x: q, y: headM * (q / flowM3h) ** 2 };
  });
}
