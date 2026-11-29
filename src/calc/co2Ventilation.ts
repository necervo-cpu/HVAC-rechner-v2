/** CO₂-Konzentration im Raum und Frischluftbedarf. Reine Rechenlogik. */

export type Co2ActivityId = 'sitting' | 'light';
export type Co2Status = 'ok' | 'warn' | 'critical';

/** CO₂-Abgabe je Person in l/h */
export const CO2_ACTIVITIES: Record<Co2ActivityId, { label: string; litersPerHour: number }> = {
  sitting: { label: 'Sitzend / Büro', litersPerHour: 20 },
  light: { label: 'Leicht aktiv', litersPerHour: 30 },
};

export const CO2_ACTIVITY_IDS = Object.keys(CO2_ACTIVITIES) as Co2ActivityId[];

export interface Co2Result {
  /** Gleichgewichtskonzentration in ppm */
  ppm: number;
  status: Co2Status;
  /** Außenluft-Volumenstrom für 1000 ppm in m³/h */
  flowFor1000: number;
  /** Außenluft-Volumenstrom je Person für 1000 ppm in m³/h */
  flowPerPersonFor1000: number;
}

export function co2Status(ppm: number, okBelow = 1000, warnMax = 1400): Co2Status {
  return ppm < okBelow ? 'ok' : ppm <= warnMax + 1e-9 ? 'warn' : 'critical';
}

export function calculateCo2(
  persons: number,
  activity: Co2ActivityId,
  flowM3h: number,
  outdoorPpm: number
): Co2Result {
  const act = CO2_ACTIVITIES[activity];
  if (!act) throw new Error('Unbekannte Aktivität.');
  if (!Number.isFinite(persons) || persons <= 0)
    throw new Error('Personenzahl muss größer als 0 sein.');
  if (!Number.isFinite(flowM3h) || flowM3h <= 0)
    throw new Error('Volumenstrom muss größer als 0 m³/h sein.');
  if (!Number.isFinite(outdoorPpm) || outdoorPpm <= 0 || outdoorPpm >= 1000)
    throw new Error('Außenluft-CO₂ muss zwischen 0 und 1000 ppm liegen.');
  const ppm = outdoorPpm + (persons * act.litersPerHour * 1000) / flowM3h;
  const flowFor1000 = (persons * act.litersPerHour * 1000) / (1000 - outdoorPpm);
  return { ppm, status: co2Status(ppm), flowFor1000, flowPerPersonFor1000: flowFor1000 / persons };
}
