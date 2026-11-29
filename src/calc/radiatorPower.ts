/** Heizkörper-Leistung bei geänderten Temperaturen (EN 442). Reine Rechenlogik. */

/** Norm-Übertemperatur bei 75/65/20 °C: 10 / ln(55/45) */
export const NORM_DELTA_T = 10 / Math.log(55 / 45);

export const RADIATOR_EXPONENTS = [
  { value: 1.3, label: '1,30 Platten-HK' },
  { value: 1.25, label: '1,25 Konvektor' },
  { value: 1.33, label: '1,33 Röhren-HK' },
] as const;

export interface RadiatorResult {
  logDeltaT: number;
  powerW: number;
  factorPercent: number;
}

export function calculateRadiatorPower(
  normPowerW: number,
  flowC: number,
  returnC: number,
  roomC: number,
  exponent: number
): RadiatorResult {
  if (!Number.isFinite(normPowerW) || normPowerW <= 0)
    throw new Error('Normleistung muss größer als 0 W sein.');
  if (![flowC, returnC, roomC].every(Number.isFinite)) throw new Error('Temperaturen ungültig.');
  if (!(flowC > returnC)) throw new Error('Vorlauf muss über dem Rücklauf liegen.');
  if (!(returnC > roomC)) throw new Error('Rücklauf muss über der Raumtemperatur liegen.');
  if (!Number.isFinite(exponent) || exponent < 1 || exponent > 1.6)
    throw new Error('Exponent zwischen 1,0 und 1,6 eingeben.');

  const logDeltaT = (flowC - returnC) / Math.log((flowC - roomC) / (returnC - roomC));
  const factor = Math.pow(logDeltaT / NORM_DELTA_T, exponent);
  return { logDeltaT, powerW: normPowerW * factor, factorPercent: factor * 100 };
}
