/** PV-Autarkie-Überschlag (Näherungsmodell, keine Simulation). Reine Rechenlogik. */

/** Spezifischer Jahresertrag in kWh je kWp (Richtwert Deutschland) */
export const PV_YIELD_KWH_PER_KWP = 950;
export const AUTARKY_MAX_PERCENT = 95;

export interface PvAutarkyResult {
  /** Jahresertrag der PV-Anlage (kWh) */
  yieldKwh: number;
  /** Verhältnis Ertrag zu Verbrauch */
  ratio: number;
  /** Autarkiegrad ohne Speicher (%) */
  autarkyNoStoragePercent: number;
  /** Autarkiegrad mit Speicher (%) */
  autarkyPercent: number;
  /** Selbst genutzter PV-Strom (kWh/a) */
  selfUseKwh: number;
  /** Eigenverbrauchsquote am PV-Ertrag (%) */
  selfUseSharePercent: number;
  /** Eingesparte Stromkosten (€/a), ohne Einspeisevergütung */
  savingsEuro: number;
}

/**
 * Näherung: Ohne Speicher sättigt der Autarkiegrad bei etwa 55 % (a = 0,55 · (1 − e^(−r/1,15))),
 * bei r = 1 ergeben sich ca. 32 %. Ein Speicher hebt den Wert Richtung a_max = 0,95 · (1 − e^(−r/0,9)),
 * je Tagesverbrauch Speicherkapazität mit Sättigung (Zeitkonstante 0,35 Tage).
 */
export function calculatePvAutarky(
  annualConsumptionKwh: number,
  pvKwp: number,
  storageKwh: number,
  priceCtPerKwh: number,
  yieldKwhPerKwp: number = PV_YIELD_KWH_PER_KWP
): PvAutarkyResult {
  if (!Number.isFinite(annualConsumptionKwh) || annualConsumptionKwh <= 0)
    throw new Error('Jahresverbrauch muss größer als 0 kWh sein.');
  if (!Number.isFinite(pvKwp) || pvKwp <= 0)
    throw new Error('PV-Leistung muss größer als 0 kWp sein.');
  if (!Number.isFinite(storageKwh) || storageKwh < 0)
    throw new Error('Speicherkapazität darf nicht negativ sein.');
  if (!Number.isFinite(priceCtPerKwh) || priceCtPerKwh <= 0)
    throw new Error('Strompreis muss größer als 0 ct/kWh sein.');
  if (!Number.isFinite(yieldKwhPerKwp) || yieldKwhPerKwp <= 0)
    throw new Error('Ertrag muss größer als 0 kWh/kWp sein.');

  const yieldKwh = pvKwp * yieldKwhPerKwp;
  const ratio = yieldKwh / annualConsumptionKwh;
  const cap = Math.min(AUTARKY_MAX_PERCENT / 100, ratio);
  const noStorage = Math.min(cap, 0.55 * (1 - Math.exp(-ratio / 1.15)));
  const aMax = Math.min(cap, (AUTARKY_MAX_PERCENT / 100) * (1 - Math.exp(-ratio / 0.9)));
  const days = storageKwh / (annualConsumptionKwh / 365);
  const gain = 1 - Math.exp(-days / 0.35);
  const autarky = Math.min(cap, noStorage + Math.max(0, aMax - noStorage) * gain);
  const selfUseKwh = autarky * annualConsumptionKwh;
  return {
    yieldKwh,
    ratio,
    autarkyNoStoragePercent: noStorage * 100,
    autarkyPercent: autarky * 100,
    selfUseKwh,
    selfUseSharePercent: (selfUseKwh / yieldKwh) * 100,
    savingsEuro: (selfUseKwh * priceCtPerKwh) / 100,
  };
}
