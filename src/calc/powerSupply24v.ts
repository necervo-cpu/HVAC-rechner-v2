/** 24-V-Netzteil-Auslegung. Reine Rechenlogik. */

export const PSU_VOLTAGE = 24;
export const PSU_SIZES_A = [1.25, 2.5, 5, 10, 20] as const;

export type LoadUnit = 'mA' | 'W';

export interface PsuLoad {
  name: string;
  count: number;
  value: number;
  unit: LoadUnit;
}

export interface PowerSupplyResult {
  /** Summenstrom ohne Reserve (A) */
  baseCurrentA: number;
  /** Strom inkl. Reserve (A) */
  totalCurrentA: number;
  /** Leistung inkl. Reserve (W) */
  totalPowerW: number;
  /** Kleinstes Standard-Netzteil ≥ Strom inkl. Reserve, `null` wenn über 20 A */
  recommendedA: number | null;
  /** Auslastung durch den Summenstrom (ohne Reserve), in % */
  utilizationPercent: number | null;
  status: 'ok' | 'warn' | 'critical';
}

export function loadCurrentA(load: PsuLoad): number {
  if (!Number.isInteger(load.count) || load.count <= 0)
    throw new Error('Anzahl muss eine ganze Zahl größer als 0 sein.');
  if (!Number.isFinite(load.value) || load.value <= 0)
    throw new Error('Strom bzw. Leistung muss größer als 0 sein.');
  return load.unit === 'mA'
    ? (load.count * load.value) / 1000
    : (load.count * load.value) / PSU_VOLTAGE;
}

export function calculatePowerSupply(
  loads: readonly PsuLoad[],
  reservePercent: number
): PowerSupplyResult {
  if (loads.length === 0) throw new Error('Mindestens einen Verbraucher eintragen.');
  if (!Number.isFinite(reservePercent) || reservePercent < 0 || reservePercent > 200)
    throw new Error('Reserve muss zwischen 0 und 200 % liegen.');
  const baseCurrentA = loads.reduce((sum, l) => sum + loadCurrentA(l), 0);
  const totalCurrentA = baseCurrentA * (1 + reservePercent / 100);
  const recommendedA = PSU_SIZES_A.find((s) => s >= totalCurrentA - 1e-9) ?? null;
  const utilizationPercent = recommendedA === null ? null : (baseCurrentA / recommendedA) * 100;
  const status =
    utilizationPercent === null
      ? 'critical'
      : utilizationPercent <= 80 + 1e-9
        ? 'ok'
        : utilizationPercent <= 95 + 1e-9
          ? 'warn'
          : 'critical';
  return {
    baseCurrentA,
    totalCurrentA,
    totalPowerW: totalCurrentA * PSU_VOLTAGE,
    recommendedA,
    utilizationPercent,
    status,
  };
}
