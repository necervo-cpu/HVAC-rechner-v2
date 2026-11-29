/** Kühlraum-Kühllast-Überschlag. Reine Rechenlogik. */

export type ColdRoomMode = 'normal' | 'freezer';
export type ColdRoomTraffic = 'low' | 'medium' | 'high';

/** Spezifische Kälteleistung in W je m³ Raumvolumen */
export const COLD_ROOM_MODES: Record<ColdRoomMode, { label: string; wattPerM3: number }> = {
  normal: { label: 'Normalkühlung +2…+6 °C', wattPerM3: 80 },
  freezer: { label: 'Tiefkühlung −18…−22 °C', wattPerM3: 130 },
};

export const COLD_ROOM_TRAFFIC: Record<ColdRoomTraffic, { label: string; factor: number }> = {
  low: { label: 'Gering', factor: 1.0 },
  medium: { label: 'Mittel', factor: 1.2 },
  high: { label: 'Hoch', factor: 1.4 },
};

export const COLD_ROOM_MODE_IDS = Object.keys(COLD_ROOM_MODES) as ColdRoomMode[];
export const COLD_ROOM_TRAFFIC_IDS = Object.keys(COLD_ROOM_TRAFFIC) as ColdRoomTraffic[];

export interface ColdRoomResult {
  baseKw: number;
  coolingKw: number;
}

export function calculateColdRoomLoad(
  volumeM3: number,
  mode: ColdRoomMode,
  traffic: ColdRoomTraffic
): ColdRoomResult {
  const m = COLD_ROOM_MODES[mode];
  const t = COLD_ROOM_TRAFFIC[traffic];
  if (!m) throw new Error('Unbekannter Modus.');
  if (!t) throw new Error('Unbekannter Zuschlag.');
  if (!Number.isFinite(volumeM3) || volumeM3 <= 0)
    throw new Error('Raumvolumen muss größer als 0 m³ sein.');
  const baseKw = (volumeM3 * m.wattPerM3) / 1000;
  return { baseKw, coolingKw: baseKw * t.factor };
}
