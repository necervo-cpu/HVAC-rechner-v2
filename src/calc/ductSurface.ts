/** Kanaloberfläche und Dämmfläche. Reine Rechenlogik. */

export type DuctKind = 'round' | 'rect';

export interface DuctSurfaceResult {
  netM2: number;
  grossM2: number;
  perMeterM2: number;
}

export function calculateDuctSurface(
  kind: DuctKind,
  lengthM: number,
  wastePercent: number,
  dims: { diameterMm?: number; widthMm?: number; heightMm?: number }
): DuctSurfaceResult {
  if (!Number.isFinite(lengthM) || lengthM <= 0)
    throw new Error('Kanallänge muss größer als 0 m sein.');
  if (!Number.isFinite(wastePercent) || wastePercent < 0 || wastePercent > 100)
    throw new Error('Verschnitt zwischen 0 und 100 % eingeben.');

  let perMeterM2: number;
  if (kind === 'round') {
    const d = dims.diameterMm;
    if (d === undefined || !Number.isFinite(d) || d <= 0)
      throw new Error('Durchmesser muss größer als 0 mm sein.');
    perMeterM2 = Math.PI * (d / 1000);
  } else if (kind === 'rect') {
    const { widthMm: w, heightMm: h } = dims;
    if (
      w === undefined ||
      h === undefined ||
      !Number.isFinite(w) ||
      !Number.isFinite(h) ||
      w <= 0 ||
      h <= 0
    ) {
      throw new Error('Breite und Höhe müssen größer als 0 mm sein.');
    }
    perMeterM2 = 2 * (w / 1000 + h / 1000);
  } else {
    throw new Error('Unbekannte Kanalform.');
  }
  const netM2 = perMeterM2 * lengthM;
  return { netM2, grossM2: netM2 * (1 + wastePercent / 100), perMeterM2 };
}
