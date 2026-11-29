/** Speicher-Ladezeit und Restlaufzeit. Reine Rechenlogik. */

export type BatteryMode = 'charge' | 'discharge';

export interface BatteryInput {
  mode: BatteryMode;
  capacityKwh: number;
  socPercent: number;
  targetSocPercent: number;
  powerKw: number;
  efficiencyPercent: number;
}

export interface BatteryResult {
  mode: BatteryMode;
  /** Beim Laden: Energie im Speicher dazu; beim Entladen: entnommene Energie im Speicher */
  storedEnergyKwh: number;
  /** Laden: aus dem Netz nötig; Entladen: nutzbar am Ausgang */
  gridEnergyKwh: number;
  hours: number;
  minutes: number;
  totalMinutes: number;
}

export function formatDuration(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes - h * 60;
  return `${h} h ${String(m).padStart(2, '0')} min`;
}

export function calculateBattery(input: BatteryInput): BatteryResult {
  const { mode, capacityKwh, socPercent, targetSocPercent, powerKw, efficiencyPercent } = input;
  if (!Number.isFinite(capacityKwh) || capacityKwh <= 0)
    throw new Error('Nutzkapazität muss größer als 0 kWh sein.');
  if (!Number.isFinite(powerKw) || powerKw <= 0)
    throw new Error('Leistung muss größer als 0 kW sein.');
  if (!Number.isFinite(efficiencyPercent) || efficiencyPercent <= 0 || efficiencyPercent > 100) {
    throw new Error('Wirkungsgrad muss zwischen 0 (exklusive) und 100 % liegen.');
  }
  for (const v of [socPercent, targetSocPercent]) {
    if (!Number.isFinite(v) || v < 0 || v > 100)
      throw new Error('SoC muss zwischen 0 und 100 % liegen.');
  }
  const eta = efficiencyPercent / 100;

  let stored: number;
  let grid: number;
  if (mode === 'charge') {
    if (targetSocPercent <= socPercent)
      throw new Error('Ziel-SoC muss über dem aktuellen SoC liegen.');
    stored = ((targetSocPercent - socPercent) / 100) * capacityKwh;
    grid = stored / eta;
  } else {
    if (targetSocPercent >= socPercent)
      throw new Error('Ziel-SoC muss unter dem aktuellen SoC liegen.');
    stored = ((socPercent - targetSocPercent) / 100) * capacityKwh;
    grid = stored * eta;
  }
  // Ladezeit nach Netzleistung, Entladezeit nach nutzbarer Ausgangsleistung
  const totalMinutes = Math.round((grid / powerKw) * 60);
  if (!Number.isFinite(totalMinutes))
    throw new Error('Zeitdauer außerhalb des gültigen Bereichs.');
  return {
    mode,
    storedEnergyKwh: stored,
    gridEnergyKwh: grid,
    hours: Math.floor(totalMinutes / 60),
    minutes: totalMinutes % 60,
    totalMinutes,
  };
}
