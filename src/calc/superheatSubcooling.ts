/** Überhitzung und Unterkühlung im Kältekreis. Reine Rechenlogik. */

export type BandStatus = 'ok' | 'warn' | 'critical';

export interface OkBand {
  okMin: number;
  okMax: number;
}

export const DEFAULT_SUPERHEAT_BAND: OkBand = { okMin: 5, okMax: 8 };
export const DEFAULT_SUBCOOLING_BAND: OkBand = { okMin: 4, okMax: 8 };

/** Warnbereich: 2 K unter dem Optimum, 4 K darüber (Standard: ÜH 3–12 K, UK 2–12 K). */
export const WARN_BELOW = 2;
export const WARN_ABOVE = 4;

export type Deviation = 'low' | 'high' | null;

export interface TemperatureDiffResult {
  deltaK: number;
  status: BandStatus;
  deviation: Deviation;
  diagnosis: string;
}

const EPS = 1e-9;

function validate(a: number, b: number, band: OkBand): void {
  if (![a, b, band.okMin, band.okMax].every(Number.isFinite))
    throw new Error('Temperaturen ungültig.');
  if (band.okMin >= band.okMax)
    throw new Error('Optimalbereich: Minimum muss unter dem Maximum liegen.');
}

function classify(delta: number, band: OkBand): { status: BandStatus; deviation: Deviation } {
  if (delta >= band.okMin - EPS && delta <= band.okMax + EPS)
    return { status: 'ok', deviation: null };
  const low = delta < band.okMin;
  const limit = low ? band.okMin - WARN_BELOW : band.okMax + WARN_ABOVE;
  const inWarn = low ? delta >= limit - EPS : delta <= limit + EPS;
  return { status: inWarn ? 'warn' : 'critical', deviation: low ? 'low' : 'high' };
}

export function calculateSuperheat(
  suctionTempC: number,
  evaporationTempC: number,
  band: OkBand = DEFAULT_SUPERHEAT_BAND
): TemperatureDiffResult {
  validate(suctionTempC, evaporationTempC, band);
  const deltaK = suctionTempC - evaporationTempC;
  const { status, deviation } = classify(deltaK, band);
  let diagnosis = 'Überhitzung im Sollbereich.';
  if (deviation === 'low') {
    diagnosis =
      status === 'critical'
        ? 'Gefahr Flüssigkeitsschlag: Verdichter schützen, EEV bzw. Expansionsventil prüfen.'
        : 'Überhitzung etwas niedrig: Einstellung des Expansionsventils prüfen.';
  } else if (deviation === 'high') {
    diagnosis =
      status === 'critical'
        ? 'Kältemittelmangel oder EEV zu weit zu: Füllmenge und Ventil prüfen.'
        : 'Überhitzung etwas hoch: Füllmenge und Verdampferfüllung prüfen.';
  }
  return { deltaK, status, deviation, diagnosis };
}

export function calculateSubcooling(
  condensationTempC: number,
  liquidTempC: number,
  band: OkBand = DEFAULT_SUBCOOLING_BAND
): TemperatureDiffResult {
  validate(condensationTempC, liquidTempC, band);
  const deltaK = condensationTempC - liquidTempC;
  const { status, deviation } = classify(deltaK, band);
  let diagnosis = 'Unterkühlung im Sollbereich.';
  if (deviation === 'low') {
    diagnosis =
      status === 'critical'
        ? 'Kältemittelmangel oder Flashgas: Leckage und Füllmenge prüfen.'
        : 'Unterkühlung etwas niedrig: Füllmenge prüfen.';
  } else if (deviation === 'high') {
    diagnosis =
      status === 'critical'
        ? 'Überfüllung: Kältemittel abführen, Verflüssigerdruck prüfen.'
        : 'Unterkühlung etwas hoch: mögliche leichte Überfüllung.';
  }
  return { deltaK, status, deviation, diagnosis };
}
