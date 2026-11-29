/** Wärmepumpen-Jahresarbeitszahl. Reine Rechenlogik. */

export type JazStatus = 'ok' | 'warn' | 'critical';

export interface JazResult {
  jaz: number;
  /** Gesamter Stromverbrauch (kWh/a) */
  totalKwh: number;
  /** Heizstab-Anteil am Gesamtstrom in % */
  heaterSharePercent: number;
  status: JazStatus;
}

export function jazStatus(jaz: number, okMin = 4, warnMin = 3): JazStatus {
  return jaz >= okMin - 1e-9 ? 'ok' : jaz >= warnMin - 1e-9 ? 'warn' : 'critical';
}

export function calculateJaz(heatKwh: number, compressorKwh: number, heaterKwh: number): JazResult {
  if (!Number.isFinite(heatKwh) || heatKwh <= 0)
    throw new Error('Wärmemenge muss größer als 0 kWh sein.');
  if (!Number.isFinite(compressorKwh) || compressorKwh <= 0)
    throw new Error('Stromverbrauch der Wärmepumpe muss größer als 0 kWh sein.');
  if (!Number.isFinite(heaterKwh) || heaterKwh < 0)
    throw new Error('Heizstab-Strom darf nicht negativ sein.');
  const totalKwh = compressorKwh + heaterKwh;
  const jaz = heatKwh / totalKwh;
  return {
    jaz,
    totalKwh,
    heaterSharePercent: (heaterKwh / totalKwh) * 100,
    status: jazStatus(jaz),
  };
}
