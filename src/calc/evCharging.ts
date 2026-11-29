/** Wallbox-Ladezeit und Reichweite. Reine Rechenlogik. */
import { formatHoursMinutes } from './duration';

export interface EvChargingResult {
  /** In den Akku geladene Energie (kWh) */
  batteryKwh: number;
  /** Aus dem Netz bezogene Energie inkl. Ladeverlust (kWh) */
  gridKwh: number;
  hours: number;
  text: string;
  rangeKm: number;
  /** Nachgeladene Reichweite pro Stunde Ladezeit */
  kmPerHour: number;
}

export function calculateEvCharging(
  batteryCapacityKwh: number,
  startSocPercent: number,
  targetSocPercent: number,
  chargePowerKw: number,
  consumptionKwhPer100km: number,
  lossPercent: number
): EvChargingResult {
  if (!Number.isFinite(batteryCapacityKwh) || batteryCapacityKwh <= 0)
    throw new Error('Akkugröße muss größer als 0 kWh sein.');
  if (!Number.isFinite(startSocPercent) || startSocPercent < 0 || startSocPercent > 100)
    throw new Error('Start-SoC muss zwischen 0 und 100 % liegen.');
  if (!Number.isFinite(targetSocPercent) || targetSocPercent < 0 || targetSocPercent > 100)
    throw new Error('Ziel-SoC muss zwischen 0 und 100 % liegen.');
  if (targetSocPercent <= startSocPercent)
    throw new Error('Ziel-SoC muss größer als der Start-SoC sein.');
  if (!Number.isFinite(chargePowerKw) || chargePowerKw <= 0)
    throw new Error('Ladeleistung muss größer als 0 kW sein.');
  if (!Number.isFinite(consumptionKwhPer100km) || consumptionKwhPer100km <= 0)
    throw new Error('Verbrauch muss größer als 0 kWh/100 km sein.');
  if (!Number.isFinite(lossPercent) || lossPercent < 0 || lossPercent >= 100)
    throw new Error('Ladeverlust muss zwischen 0 und 100 % liegen.');
  const batteryKwh = (batteryCapacityKwh * (targetSocPercent - startSocPercent)) / 100;
  const gridKwh = batteryKwh / (1 - lossPercent / 100);
  const hours = gridKwh / chargePowerKw;
  const rangeKm = (batteryKwh / consumptionKwhPer100km) * 100;
  return {
    batteryKwh,
    gridKwh,
    hours,
    text: formatHoursMinutes(hours),
    rangeKm,
    kmPerHour: rangeKm / hours,
  };
}
