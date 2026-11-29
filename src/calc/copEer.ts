/** COP/EER, Umweltwärme und effektiver Wärme- bzw. Kältepreis. Reine Rechenlogik. */

export type CopStatus = 'ok' | 'warn' | 'critical';

export interface CopResult {
  cop: number;
  /** Umweltwärme Q_Umwelt = max(0, Q − P_el) in kW */
  ambientHeatKw: number;
  /** Anteil der Umweltwärme an Q in % */
  ambientSharePercent: number;
  /** Effektiver Preis je kWh thermisch in ct */
  effectivePriceCt: number;
  status: CopStatus;
}

export function calculateCop(
  thermalKw: number,
  electricKw: number,
  priceCtPerKwh: number
): CopResult {
  if (!Number.isFinite(thermalKw) || thermalKw <= 0)
    throw new Error('Thermische Leistung muss größer als 0 kW sein.');
  if (!Number.isFinite(electricKw) || electricKw <= 0)
    throw new Error('Elektrische Aufnahme muss größer als 0 kW sein.');
  if (!Number.isFinite(priceCtPerKwh) || priceCtPerKwh < 0)
    throw new Error('Strompreis darf nicht negativ sein.');

  const cop = thermalKw / electricKw;
  const ambientHeatKw = Math.max(0, thermalKw - electricKw);
  const ambientSharePercent = (ambientHeatKw / thermalKw) * 100;
  return {
    cop,
    ambientHeatKw,
    ambientSharePercent,
    effectivePriceCt: priceCtPerKwh / cop,
    status: cop >= 4 - 1e-9 ? 'ok' : cop >= 2.8 - 1e-9 ? 'warn' : 'critical',
  };
}
