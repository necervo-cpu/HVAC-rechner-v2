/** Heizkurve (Standardformel): T_VL = B + S · 1,18 · (B − T_A)^0,92 mit B = T_R + Verschiebung, begrenzt auf 20–75 °C. Reine Rechenlogik. */

export interface HeatingCurveInput {
  outdoorTempC: number;
  roomTempC: number;
  slope: number;
  offsetK: number;
}

export const SUPPORT_POINTS_C = [10, 0, -12, -15] as const;

export interface HeatingCurvePoint {
  outdoorTempC: number;
  flowTempC: number;
}

export function calculateFlowTemp(input: HeatingCurveInput): number {
  const { outdoorTempC, roomTempC, slope, offsetK } = input;
  if (![outdoorTempC, roomTempC, slope, offsetK].every(Number.isFinite))
    throw new Error('Eingaben ungültig.');
  if (slope < 0.2 || slope > 2.5) throw new Error('Neigung muss zwischen 0,2 und 2,5 liegen.');
  if (offsetK < -10 || offsetK > 10) throw new Error('Niveau muss zwischen −10 und +10 K liegen.');
  if (roomTempC <= 0) throw new Error('Raum-Soll muss größer als 0 °C sein.');

  const baseTemp = roomTempC + offsetK;
  const diff = Math.max(0, baseTemp - outdoorTempC);
  const flow = baseTemp + slope * 1.18 * Math.pow(diff, 0.92);
  return Math.min(75, Math.max(20, flow));
}

export function calculateHeatingCurvePoints(
  roomTempC: number,
  slope: number,
  offsetK: number,
  outdoorTemps: readonly number[] = SUPPORT_POINTS_C
): HeatingCurvePoint[] {
  return outdoorTemps.map((t) => ({
    outdoorTempC: t,
    flowTempC: calculateFlowTemp({ outdoorTempC: t, roomTempC, slope, offsetK }),
  }));
}

/** Lambda 3-Punkt-Heizkurve: stückweise linear zwischen +22 °C, 0 °C und −22 °C inkl. Parallel-Offset, begrenzt auf 15–75 °C. */
export const LAMBDA_SUPPORT_POINTS_C = [22, 0, -22] as const;
export const LAMBDA_MIN_FLOW_C = 15;
export const LAMBDA_MAX_FLOW_C = 75;

export interface LambdaHeatingCurveInput {
  outdoorTempC: number;
  warmPointC: number;
  midPointC: number;
  coldPointC: number;
  offsetK: number;
  heatingLimitC?: number;
}

export interface LambdaHeatingCurveResult {
  flowTempC: number;
  baseFlowTempC: number;
  isSummerMode: boolean;
  isMonotonic: boolean;
}

export interface LambdaPreset {
  id: 'fbh_standard' | 'fbh_altbau' | 'radiators';
  label: string;
  warmPointC: number;
  midPointC: number;
  coldPointC: number;
  offsetK: number;
}

export const LAMBDA_PRESETS: readonly LambdaPreset[] = [
  {
    id: 'fbh_standard',
    label: 'Lambda FBH Standard',
    warmPointC: 25,
    midPointC: 30,
    coldPointC: 35,
    offsetK: 0,
  },
  {
    id: 'fbh_altbau',
    label: 'FBH Altbau / Mischkreis',
    warmPointC: 26,
    midPointC: 34,
    coldPointC: 42,
    offsetK: 0,
  },
  {
    id: 'radiators',
    label: 'Heizkörper',
    warmPointC: 28,
    midPointC: 42,
    coldPointC: 55,
    offsetK: 0,
  },
] as const;

const roundOneDecimal = (v: number) => Math.round(v * 10) / 10;
const clampLambdaFlow = (v: number) =>
  roundOneDecimal(Math.min(LAMBDA_MAX_FLOW_C, Math.max(LAMBDA_MIN_FLOW_C, v)));

export function evaluateLambdaHeatingCurve(
  input: LambdaHeatingCurveInput
): LambdaHeatingCurveResult {
  const { outdoorTempC, warmPointC, midPointC, coldPointC, offsetK, heatingLimitC } = input;
  const nums = [outdoorTempC, warmPointC, midPointC, coldPointC, offsetK];
  if (heatingLimitC !== undefined) nums.push(heatingLimitC);
  if (!nums.every(Number.isFinite)) throw new Error('Eingaben ungültig.');
  if (warmPointC < 15 || warmPointC > 45)
    throw new Error('Warmpunkt (+22 °C) muss zwischen 15 und 45 °C liegen.');
  if (midPointC < 20 || midPointC > 60)
    throw new Error('Mittelpunkt (0 °C) muss zwischen 20 und 60 °C liegen.');
  if (coldPointC < 25 || coldPointC > 75)
    throw new Error('Kaltpunkt (−22 °C) muss zwischen 25 und 75 °C liegen.');
  if (offsetK < -10 || offsetK > 10)
    throw new Error('Vorlauf-Offset muss zwischen −10 und +10 K liegen.');
  if (heatingLimitC !== undefined && (heatingLimitC < 10 || heatingLimitC > 22))
    throw new Error('Heizgrenze muss zwischen 10 und 22 °C liegen.');

  let rawBase: number;
  if (outdoorTempC >= 22) {
    rawBase = warmPointC;
  } else if (outdoorTempC >= 0) {
    rawBase = midPointC + (outdoorTempC / 22) * (warmPointC - midPointC);
  } else if (outdoorTempC > -22) {
    rawBase = midPointC + (outdoorTempC / -22) * (coldPointC - midPointC);
  } else {
    rawBase = coldPointC;
  }

  const baseFlowTempC = clampLambdaFlow(rawBase);
  const flowTempC = clampLambdaFlow(rawBase + offsetK);
  const isSummerMode = heatingLimitC !== undefined && outdoorTempC > heatingLimitC;
  const isMonotonic = warmPointC <= midPointC && midPointC <= coldPointC;

  return { flowTempC, baseFlowTempC, isSummerMode, isMonotonic };
}

export function calculateLambdaFlowTemp(input: LambdaHeatingCurveInput): number {
  return evaluateLambdaHeatingCurve(input).flowTempC;
}
