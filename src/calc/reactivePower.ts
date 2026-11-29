/** Blindleistungskompensation. Reine Rechenlogik. */

export type CompensationGrid = '1ph' | '3ph';

export interface ReactivePowerInput {
  powerKw: number;
  cosPhi1: number;
  cosPhi2: number;
  voltageV: number;
  /** 1~: Kondensator an U; 3~: Dreieckschaltung, Kapazität je Strang */
  grid: CompensationGrid;
  frequencyHz?: number;
}

export interface ReactivePowerResult {
  /** Benötigte Kompensationsleistung in kvar (0, wenn keine nötig) */
  qcKvar: number;
  /** Kapazität in µF (1~: gesamt, 3~: je Strang im Dreieck) */
  capacityUf: number;
  needed: boolean;
}

const tanOf = (cos: number) => Math.tan(Math.acos(cos));

export function calculateReactivePower(input: ReactivePowerInput): ReactivePowerResult {
  const { powerKw, cosPhi1, cosPhi2, voltageV, grid } = input;
  const f = input.frequencyHz ?? 50;
  if (!Number.isFinite(powerKw) || powerKw <= 0)
    throw new Error('Wirkleistung muss größer als 0 kW sein.');
  for (const c of [cosPhi1, cosPhi2]) {
    if (!Number.isFinite(c) || c <= 0 || c > 1)
      throw new Error('cos φ muss zwischen 0 (exklusive) und 1 liegen.');
  }
  if (!Number.isFinite(voltageV) || voltageV <= 0)
    throw new Error('Spannung muss größer als 0 V sein.');
  if (!Number.isFinite(f) || f <= 0) throw new Error('Frequenz muss größer als 0 Hz sein.');

  const qc = powerKw * (tanOf(cosPhi1) - tanOf(cosPhi2));
  if (qc <= 0) return { qcKvar: 0, capacityUf: 0, needed: false };

  const omega = 2 * Math.PI * f;
  const perPhase = grid === '3ph' ? 3 : 1;
  const capacityF = (qc * 1000) / (perPhase * omega * voltageV * voltageV);
  return { qcKvar: qc, capacityUf: capacityF * 1e6, needed: true };
}
