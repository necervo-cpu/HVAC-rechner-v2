/** Pufferspeicher: Wärmeinhalt und Aufheizzeit (Wasser, 1,163 Wh/(l·K)). Reine Rechenlogik. */

export const WATER_WH_PER_L_K = 1.163;
export const BUFFER_MIN_TEMP_C = 0;
export const BUFFER_MAX_TEMP_C = 110;

export interface BufferTankResult {
  energyKwh: number;
  hours: number;
  minutes: number;
  totalMinutes: number;
}

export function calculateBufferTank(
  volumeL: number,
  startC: number,
  targetC: number,
  powerKw: number
): BufferTankResult {
  if (!Number.isFinite(volumeL) || volumeL <= 0)
    throw new Error('Speichervolumen muss größer als 0 l sein.');
  if (![startC, targetC].every(Number.isFinite)) throw new Error('Temperaturen ungültig.');
  if (
    startC < BUFFER_MIN_TEMP_C ||
    startC > BUFFER_MAX_TEMP_C ||
    targetC < BUFFER_MIN_TEMP_C ||
    targetC > BUFFER_MAX_TEMP_C
  ) {
    throw new Error(
      `Temperaturen müssen zwischen ${BUFFER_MIN_TEMP_C} und ${BUFFER_MAX_TEMP_C} °C liegen.`
    );
  }
  if (targetC <= startC) throw new Error('Zieltemperatur muss über der Starttemperatur liegen.');
  if (!Number.isFinite(powerKw) || powerKw <= 0)
    throw new Error('Heizleistung muss größer als 0 kW sein.');

  const energyKwh = (volumeL * WATER_WH_PER_L_K * (targetC - startC)) / 1000;
  const totalMinutes = Math.round((energyKwh / powerKw) * 60);
  if (!Number.isFinite(totalMinutes))
    throw new Error('Aufheizzeit außerhalb des gültigen Bereichs.');
  return {
    energyKwh,
    hours: Math.floor(totalMinutes / 60),
    minutes: totalMinutes % 60,
    totalMinutes,
  };
}
