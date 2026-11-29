/** PV-String: Leerlaufspannung bei Kälte. Reine Rechenlogik. */

export type PvStatus = 'ok' | 'warn' | 'critical';

export interface PvStringInput {
  uocV: number;
  /** Temperaturkoeffizient der Leerlaufspannung in %/K (negativ) */
  tempCoeffPercentPerK: number;
  minTempC: number;
  modules: number;
  maxInverterV: number;
}

export interface PvStringResult {
  /** Leerlaufspannung eines Moduls bei T min */
  moduleColdV: number;
  stringV: number;
  /** Anteil an U max in % */
  percentOfMax: number;
  status: PvStatus;
  /** Maximal zulässige Modulanzahl */
  maxModules: number;
}

export function calculatePvString(input: PvStringInput): PvStringResult {
  const { uocV, tempCoeffPercentPerK: beta, minTempC, modules, maxInverterV } = input;
  if (!Number.isFinite(uocV) || uocV <= 0)
    throw new Error('Leerlaufspannung muss größer als 0 V sein.');
  if (!Number.isFinite(beta) || beta > 0 || beta < -2)
    throw new Error('Temperaturkoeffizient muss zwischen −2 und 0 %/K liegen.');
  if (!Number.isFinite(minTempC) || minTempC < -60 || minTempC > 25)
    throw new Error('Minimale Temperatur zwischen −60 und 25 °C eingeben.');
  if (!Number.isInteger(modules) || modules < 1)
    throw new Error('Modulanzahl muss eine ganze Zahl ≥ 1 sein.');
  if (!Number.isFinite(maxInverterV) || maxInverterV <= 0)
    throw new Error('Max. WR-Eingangsspannung muss größer als 0 V sein.');

  const moduleColdV = uocV * (1 + (beta / 100) * (minTempC - 25));
  const stringV = modules * moduleColdV;
  const percentOfMax = (stringV / maxInverterV) * 100;
  return {
    moduleColdV,
    stringV,
    percentOfMax,
    status: stringV > maxInverterV + 1e-9 ? 'critical' : percentOfMax >= 95 - 1e-9 ? 'warn' : 'ok',
    maxModules: Math.floor(maxInverterV / moduleColdV + 1e-9),
  };
}
