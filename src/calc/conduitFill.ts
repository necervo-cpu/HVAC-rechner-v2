/** Füllgrad von Leerrohr und Kabelkanal. Reine Rechenlogik. */

export type FillStatus = 'ok' | 'warn' | 'critical';

export const CONDUITS = [
  { id: 'M16', innerMm: 11 },
  { id: 'M20', innerMm: 14 },
  { id: 'M25', innerMm: 19 },
  { id: 'M32', innerMm: 25 },
  { id: 'M40', innerMm: 33 },
  { id: 'M50', innerMm: 42 },
] as const;

export const CABLE_TYPES = [
  { id: 'nym3x15', label: 'NYM 3×1,5', diameterMm: 9 },
  { id: 'nym5x15', label: 'NYM 5×1,5', diameterMm: 10 },
  { id: 'nym5x25', label: 'NYM 5×2,5', diameterMm: 12 },
  { id: 'nym5x6', label: 'NYM 5×6', diameterMm: 16 },
  { id: 'cat7', label: 'CAT7', diameterMm: 7.5 },
  { id: 'ysly5x075', label: 'YSLY-JB 5×0,75', diameterMm: 7 },
] as const;

export type ContainerSpec =
  { kind: 'conduit'; innerMm: number } | { kind: 'channel'; widthMm: number; heightMm: number };

export interface CableLoad {
  diameterMm: number;
  count: number;
}

export interface ConduitFillResult {
  cableAreaMm2: number;
  containerAreaMm2: number;
  fillPercent: number;
  status: FillStatus;
  cableCount: number;
  /** True, wenn mindestens ein gewählter Kabel-Ø größer als das lichte Innenmaß ist */
  exceedsDimension: boolean;
}

export function calculateConduitFill(
  container: ContainerSpec,
  cables: readonly CableLoad[]
): ConduitFillResult {
  let containerAreaMm2: number;
  let maxClearanceMm: number;
  if (container.kind === 'conduit') {
    if (!Number.isFinite(container.innerMm) || container.innerMm <= 0)
      throw new Error('Rohr-Innendurchmesser muss größer als 0 mm sein.');
    containerAreaMm2 = (Math.PI / 4) * container.innerMm ** 2;
    maxClearanceMm = container.innerMm;
  } else {
    if (
      !Number.isFinite(container.widthMm) ||
      container.widthMm <= 0 ||
      !Number.isFinite(container.heightMm) ||
      container.heightMm <= 0
    ) {
      throw new Error('Breite und Höhe des Kanals müssen größer als 0 mm sein.');
    }
    containerAreaMm2 = container.widthMm * container.heightMm;
    maxClearanceMm = Math.min(container.widthMm, container.heightMm);
  }
  let cableAreaMm2 = 0;
  let cableCount = 0;
  let exceedsDimension = false;
  for (const c of cables) {
    if (!Number.isFinite(c.diameterMm) || c.diameterMm <= 0)
      throw new Error('Leitungsdurchmesser muss größer als 0 mm sein.');
    if (!Number.isInteger(c.count) || c.count < 0)
      throw new Error('Anzahl muss eine ganze Zahl ≥ 0 sein.');
    if (c.count > 0 && c.diameterMm > maxClearanceMm + 1e-9) {
      exceedsDimension = true;
    }
    cableAreaMm2 += c.count * (Math.PI / 4) * c.diameterMm ** 2;
    cableCount += c.count;
  }
  if (cableCount === 0) throw new Error('Mindestens eine Leitung auswählen.');
  const fillPercent = (cableAreaMm2 / containerAreaMm2) * 100;
  const status: FillStatus = exceedsDimension
    ? 'critical'
    : fillPercent <= 40 + 1e-9
      ? 'ok'
      : fillPercent <= 60 + 1e-9
        ? 'warn'
        : 'critical';
  return {
    cableAreaMm2,
    containerAreaMm2,
    fillPercent,
    status,
    cableCount,
    exceedsDimension,
  };
}
