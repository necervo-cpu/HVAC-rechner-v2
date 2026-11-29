/** Pufferspeicher zur Überbrückung der EVU-Sperrzeit. Reine Rechenlogik. */

export const STANDARD_BUFFER_SIZES_L = [100, 200, 300, 500, 800, 1000] as const;

export interface WpBufferResult {
  /** Mindestvolumen in Litern (gerundet) */
  volumeL: number;
  /** Nächstgrößerer Standard-Puffer, `null` wenn über 1000 l */
  recommendedL: number | null;
  /** Anzahl 1000-l-Speicher, wenn das Volumen über dem größten Standard-Puffer liegt */
  parallelCount: number;
  /** Gespeicherte Energie in kWh */
  energyKwh: number;
}

export function calculateWpBuffer(
  heatLoadKw: number,
  blockHours: number,
  deltaT: number
): WpBufferResult {
  if (!Number.isFinite(heatLoadKw) || heatLoadKw <= 0)
    throw new Error('Heizlast muss größer als 0 kW sein.');
  if (!Number.isFinite(blockHours) || blockHours <= 0 || blockHours > 24)
    throw new Error('Sperrzeit muss zwischen 0 und 24 h liegen.');
  if (!Number.isFinite(deltaT) || deltaT <= 0)
    throw new Error('Speicher-Spreizung muss größer als 0 K sein.');
  const exact = (heatLoadKw * blockHours * 1000) / (1.163 * deltaT);
  const recommendedL = STANDARD_BUFFER_SIZES_L.find((s) => s >= exact - 1e-9) ?? null;
  return {
    volumeL: Math.ceil(exact - 1e-9),
    recommendedL,
    parallelCount: Math.ceil(exact / 1000 - 1e-9),
    energyKwh: heatLoadKw * blockHours,
  };
}
