/** Kältemittel-Nachfüllmenge bei verlängerter Leitung. Reine Rechenlogik. */

export interface RefrigerantChargeInput {
  factoryChargeKg: number;
  freeLengthM: number;
  actualLengthM: number;
  addPerMeterG: number;
}

export interface RefrigerantChargeResult {
  extraMeters: number;
  addGrams: number;
  addKg: number;
  totalKg: number;
}

export function calculateRefrigerantCharge(input: RefrigerantChargeInput): RefrigerantChargeResult {
  const { factoryChargeKg, freeLengthM, actualLengthM, addPerMeterG } = input;
  if (!Number.isFinite(factoryChargeKg) || factoryChargeKg <= 0)
    throw new Error('Werksfüllung muss größer als 0 kg sein.');
  if (!Number.isFinite(freeLengthM) || freeLengthM < 0)
    throw new Error('Vorgefüllte Leitungslänge darf nicht negativ sein.');
  if (!Number.isFinite(actualLengthM) || actualLengthM <= 0)
    throw new Error('Leitungslänge muss größer als 0 m sein.');
  if (!Number.isFinite(addPerMeterG) || addPerMeterG < 0)
    throw new Error('Nachfüllmenge pro Meter darf nicht negativ sein.');

  const extraMeters = Math.max(0, actualLengthM - freeLengthM);
  const addGrams = extraMeters * addPerMeterG;
  const addKg = addGrams / 1000;
  return { extraMeters, addGrams, addKg, totalKg: factoryChargeKg + addKg };
}
