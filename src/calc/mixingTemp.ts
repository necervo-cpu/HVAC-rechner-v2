/** Mischwassertemperatur und Mischungsverhältnis. Reine Rechenlogik. */

export type MixingMode = 'resultTemp' | 'ratio';

export interface MixingInput {
  mode: MixingMode;
  /** Temperatur Strom 1 (kalt) in °C */
  temp1C: number;
  /** Temperatur Strom 2 (warm) in °C */
  temp2C: number;
  /** Volumenströme in l/min (Modus `resultTemp`) */
  flow1?: number;
  flow2?: number;
  /** Zieltemperatur in °C und Gesamtvolumenstrom in l/min (Modus `ratio`) */
  targetTempC?: number;
  totalFlow?: number;
}

export interface MixingResult {
  mode: MixingMode;
  mixTempC: number;
  totalFlow: number;
  flow1: number;
  flow2: number;
  /** Anteil Strom 2 (warm) in % */
  share2Percent: number;
  share1Percent: number;
}

export function calculateMixing(input: MixingInput): MixingResult {
  const { mode, temp1C, temp2C } = input;
  if (!Number.isFinite(temp1C) || !Number.isFinite(temp2C))
    throw new Error('Temperaturen ungültig.');

  if (mode === 'resultTemp') {
    const { flow1, flow2 } = input;
    if (
      flow1 === undefined ||
      flow2 === undefined ||
      !Number.isFinite(flow1) ||
      !Number.isFinite(flow2)
    ) {
      throw new Error('Volumenströme ungültig.');
    }
    if (flow1 < 0 || flow2 < 0 || flow1 + flow2 <= 0)
      throw new Error('Volumenströme dürfen nicht negativ sein und nicht beide 0.');
    const total = flow1 + flow2;
    return {
      mode,
      mixTempC: (flow1 * temp1C + flow2 * temp2C) / total,
      totalFlow: total,
      flow1,
      flow2,
      share1Percent: (flow1 / total) * 100,
      share2Percent: (flow2 / total) * 100,
    };
  }

  const { targetTempC, totalFlow } = input;
  if (targetTempC === undefined || !Number.isFinite(targetTempC))
    throw new Error('Zieltemperatur ungültig.');
  if (totalFlow === undefined || !Number.isFinite(totalFlow) || totalFlow <= 0) {
    throw new Error('Gesamtvolumenstrom muss größer als 0 sein.');
  }
  if (temp1C === temp2C) throw new Error('Die beiden Temperaturen müssen sich unterscheiden.');
  const share2 = (targetTempC - temp1C) / (temp2C - temp1C);
  if (share2 < -1e-9 || share2 > 1 + 1e-9) {
    throw new Error('Zieltemperatur muss zwischen den beiden Eingangstemperaturen liegen.');
  }
  const clamped = Math.min(1, Math.max(0, share2));
  const f2 = totalFlow * clamped;
  return {
    mode,
    mixTempC: targetTempC,
    totalFlow,
    flow1: totalFlow - f2,
    flow2: f2,
    share1Percent: (1 - clamped) * 100,
    share2Percent: clamped * 100,
  };
}
