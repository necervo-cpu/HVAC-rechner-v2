/** Wärmeverlust von Rohrleitungen: ungedämmt gegen gedämmt (GEG, λ = 0,035). Reine Rechenlogik. */

export type PipeDn = 15 | 20 | 25 | 32 | 40 | 50;

export const PIPE_DN_LIST: readonly PipeDn[] = [15, 20, 25, 32, 40, 50];

/** Stahlrohr-Außendurchmesser in mm und Dämmdicke bei 100 % nach GEG Anlage 8 in mm (λ = 0,035 W/(m·K)) */
export const PIPE_DN_DATA: Record<PipeDn, { outerMm: number; insulationMm: number }> = {
  15: { outerMm: 21.3, insulationMm: 20 },
  20: { outerMm: 26.9, insulationMm: 20 },
  25: { outerMm: 33.7, insulationMm: 30 },
  32: { outerMm: 42.4, insulationMm: 30 },
  40: { outerMm: 48.3, insulationMm: 40 },
  50: { outerMm: 60.3, insulationMm: 50 },
};

export const INSULATION_LAMBDA = 0.035;
/** Wärmeübergang (Konvektion + Strahlung) am blanken Rohr, W/(m²·K) */
export const ALPHA_BARE = 12;
/** Wärmeübergang an der Dämmoberfläche, W/(m²·K) */
export const ALPHA_INSULATED = 8;

export interface PipeHeatLossVariant {
  wattPerM: number;
  watt: number;
  kwhPerYear: number;
  euroPerYear: number;
}

export interface PipeHeatLossResult {
  bare: PipeHeatLossVariant;
  insulated: PipeHeatLossVariant;
  /** Verlust gedämmt in % vom ungedämmten Verlust */
  insulatedSharePercent: number;
  savingsEuroPerYear: number;
  savingsKwhPerYear: number;
}

export function bareLossWattPerM(dn: PipeDn, deltaT: number): number {
  const d = PIPE_DN_DATA[dn].outerMm / 1000;
  return Math.PI * d * ALPHA_BARE * deltaT;
}

export function insulatedLossWattPerM(dn: PipeDn, deltaT: number): number {
  const { outerMm, insulationMm } = PIPE_DN_DATA[dn];
  const d = outerMm / 1000;
  const da = d + (2 * insulationMm) / 1000;
  const resistance = Math.log(da / d) / (2 * INSULATION_LAMBDA) + 1 / (ALPHA_INSULATED * da);
  return (Math.PI * deltaT) / resistance;
}

export function calculatePipeHeatLoss(
  lengthM: number,
  dn: PipeDn,
  mediumTempC: number,
  ambientTempC: number,
  hoursPerYear: number,
  priceCtPerKwh: number
): PipeHeatLossResult {
  if (!Number.isFinite(lengthM) || lengthM <= 0)
    throw new Error('Rohrlänge muss größer als 0 m sein.');
  if (!(dn in PIPE_DN_DATA)) throw new Error('Unbekannte Nennweite.');
  if (!Number.isFinite(mediumTempC) || !Number.isFinite(ambientTempC))
    throw new Error('Temperaturen müssen Zahlen sein.');
  const deltaT = mediumTempC - ambientTempC;
  if (deltaT <= 0) throw new Error('Medientemperatur muss über der Umgebungstemperatur liegen.');
  if (!Number.isFinite(hoursPerYear) || hoursPerYear <= 0 || hoursPerYear > 8760)
    throw new Error('Betriebsstunden müssen zwischen 0 und 8760 h liegen.');
  if (!Number.isFinite(priceCtPerKwh) || priceCtPerKwh <= 0)
    throw new Error('Energiepreis muss größer als 0 ct/kWh sein.');
  const variant = (wattPerM: number): PipeHeatLossVariant => {
    const watt = wattPerM * lengthM;
    const kwhPerYear = (watt * hoursPerYear) / 1000;
    return { wattPerM, watt, kwhPerYear, euroPerYear: (kwhPerYear * priceCtPerKwh) / 100 };
  };
  const bare = variant(bareLossWattPerM(dn, deltaT));
  const insulated = variant(insulatedLossWattPerM(dn, deltaT));
  return {
    bare,
    insulated,
    insulatedSharePercent: (insulated.watt / bare.watt) * 100,
    savingsEuroPerYear: bare.euroPerYear - insulated.euroPerYear,
    savingsKwhPerYear: bare.kwhPerYear - insulated.kwhPerYear,
  };
}
