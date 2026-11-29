/** Mischlufttemperatur zweier Luftströme. Reine Rechenlogik. */

export interface AirMixingResult {
  mixTempC: number;
  totalM3h: number;
  share1Percent: number;
  share2Percent: number;
}

export function calculateAirMixing(
  flow1M3h: number,
  temp1C: number,
  flow2M3h: number,
  temp2C: number
): AirMixingResult {
  if (![flow1M3h, temp1C, flow2M3h, temp2C].every(Number.isFinite))
    throw new Error('Eingaben ungültig.');
  if (flow1M3h < 0 || flow2M3h < 0) throw new Error('Volumenströme dürfen nicht negativ sein.');
  const total = flow1M3h + flow2M3h;
  if (total <= 0) throw new Error('Mindestens ein Volumenstrom muss größer als 0 sein.');
  return {
    mixTempC: (flow1M3h * temp1C + flow2M3h * temp2C) / total,
    totalM3h: total,
    share1Percent: (flow1M3h / total) * 100,
    share2Percent: (flow2M3h / total) * 100,
  };
}
