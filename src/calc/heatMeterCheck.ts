/** Wärmemengenzähler-Check: Anzeige gegen Kontrollrechnung. Reine Rechenlogik. */

export type HeatMeterStatus = 'ok' | 'warn' | 'critical';

export const WATER_CP_WH_PER_L_K = 1.163;

export interface HeatMeterCheckResult {
  /** Aus Volumenstrom und Spreizung berechnete Leistung (kW) */
  calculatedKw: number;
  deltaT: number;
  /** WMZ − Rechnung (kW) */
  deviationKw: number;
  /** (WMZ − Rechnung) / Rechnung (%) */
  deviationPercent: number;
  status: HeatMeterStatus;
}

export function calculateHeatMeterCheck(
  meterKw: number,
  flowLph: number,
  flowTempC: number,
  returnTempC: number,
  limits: { okPercent: number; warnPercent: number } = { okPercent: 5, warnPercent: 10 }
): HeatMeterCheckResult {
  if (!Number.isFinite(meterKw) || meterKw < 0)
    throw new Error('WMZ-Leistung darf nicht negativ sein.');
  if (!Number.isFinite(flowLph) || flowLph <= 0)
    throw new Error('Volumenstrom muss größer als 0 l/h sein.');
  if (!Number.isFinite(flowTempC) || !Number.isFinite(returnTempC))
    throw new Error('Temperaturen müssen Zahlen sein.');
  const deltaT = flowTempC - returnTempC;
  if (deltaT <= 0) throw new Error('Vorlauf muss wärmer als der Rücklauf sein.');
  const calculatedKw = (flowLph * WATER_CP_WH_PER_L_K * deltaT) / 1000;
  const deviationKw = meterKw - calculatedKw;
  const deviationPercent = (deviationKw / calculatedKw) * 100;
  const abs = Math.abs(deviationPercent);
  const status: HeatMeterStatus =
    abs <= limits.okPercent + 1e-9 ? 'ok' : abs <= limits.warnPercent + 1e-9 ? 'warn' : 'critical';
  return { calculatedKw, deltaT, deviationKw, deviationPercent, status };
}
