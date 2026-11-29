/** Vakuum-Einheiten umrechnen und Evakuierung bewerten. Reine Rechenlogik. */

export type VacuumUnit = 'micron' | 'mbar' | 'pa' | 'torr';
export type VacuumStatus = 'ok' | 'warn' | 'critical';

/** Micron (µm Hg = mTorr) je Einheit */
const MICRON_PER_UNIT: Record<VacuumUnit, number> = {
  micron: 1,
  mbar: 750.062,
  pa: 7.50062,
  torr: 1000,
};

export const VACUUM_UNITS: readonly VacuumUnit[] = ['micron', 'mbar', 'pa', 'torr'];
export const VACUUM_OK_MICRON = 500;
export const VACUUM_WARN_MICRON = 1000;

export interface VacuumResult {
  micron: number;
  mbar: number;
  pa: number;
  torr: number;
  status: VacuumStatus;
}

export function vacuumStatus(micron: number): VacuumStatus {
  return micron <= VACUUM_OK_MICRON + 1e-9
    ? 'ok'
    : micron <= VACUUM_WARN_MICRON + 1e-9
      ? 'warn'
      : 'critical';
}

export function convertVacuum(value: number, unit: VacuumUnit): VacuumResult {
  if (!(unit in MICRON_PER_UNIT)) throw new Error('Unbekannte Einheit.');
  if (!Number.isFinite(value) || value < 0) throw new Error('Wert darf nicht negativ sein.');
  const micron = value * MICRON_PER_UNIT[unit];
  return {
    micron,
    mbar: micron / MICRON_PER_UNIT.mbar,
    pa: micron / MICRON_PER_UNIT.pa,
    torr: micron / MICRON_PER_UNIT.torr,
    status: vacuumStatus(micron),
  };
}
