/** USV-Überbrückungszeit. Reine Rechenlogik. */
import { formatHoursMinutes, splitHoursMinutes } from './duration';

export const UPS_VOLTAGES = [12, 24, 48] as const;

export interface UpsRuntimeResult {
  /** Nutzbare Energie in Wh */
  usableWh: number;
  hours: number;
  text: string;
  /** hh:mm */
  hhmm: string;
}

export function calculateUpsRuntime(
  voltageV: number,
  capacityAh: number,
  loadW: number,
  efficiencyPercent: number,
  dodPercent: number
): UpsRuntimeResult {
  if (!Number.isFinite(voltageV) || voltageV <= 0)
    throw new Error('Systemspannung muss größer als 0 V sein.');
  if (!Number.isFinite(capacityAh) || capacityAh <= 0)
    throw new Error('Batteriekapazität muss größer als 0 Ah sein.');
  if (!Number.isFinite(loadW) || loadW <= 0) throw new Error('Last muss größer als 0 W sein.');
  if (!Number.isFinite(efficiencyPercent) || efficiencyPercent <= 0 || efficiencyPercent > 100)
    throw new Error('Wirkungsgrad muss zwischen 0 und 100 % liegen.');
  if (!Number.isFinite(dodPercent) || dodPercent <= 0 || dodPercent > 100)
    throw new Error('Entladetiefe muss zwischen 0 und 100 % liegen.');
  const usableWh = voltageV * capacityAh * (dodPercent / 100) * (efficiencyPercent / 100);
  const hours = usableWh / loadW;
  const { hours: h, minutes: m } = splitHoursMinutes(hours);
  return {
    usableWh,
    hours,
    text: formatHoursMinutes(hours),
    hhmm: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
  };
}
