/** Abtau- und Vereisungs-Check für Luft-Wärmepumpen. Reine Rechenlogik. */
import { calculateDewPoint } from './dewPoint';
import { frostPointFromWmoRhC } from './magnus';

export type DefrostStatus = 'ok' | 'warn' | 'critical';

export interface DefrostResult {
  evaporationC: number;
  dewPointC: number;
  status: DefrostStatus;
  message: string;
}

export function checkDefrost(
  outdoorC: number,
  relHumidity: number,
  evaporationC?: number
): DefrostResult {
  if (!Number.isFinite(outdoorC)) throw new Error('Außentemperatur ungültig.');
  const t0 = evaporationC ?? outdoorC - 6;
  if (!Number.isFinite(t0)) throw new Error('Verdampfungstemperatur ungültig.');
  if (evaporationC !== undefined && t0 > outdoorC) {
    throw new Error('Verdampfungstemperatur darf nicht über der Außentemperatur liegen.');
  }
  const dewPointC = calculateDewPoint({ tempC: outdoorC, relHumidity }).dewPointC;
  const frostPointC = frostPointFromWmoRhC(outdoorC, relHumidity);

  if (t0 < 0 && t0 < frostPointC && outdoorC >= -2 && outdoorC <= 5 && relHumidity > 80) {
    return {
      evaporationC: t0,
      dewPointC,
      status: 'critical',
      message: 'Hohe Vereisungsgefahr, häufiges Abtauen zu erwarten.',
    };
  }
  if (t0 < 0 && t0 < frostPointC) {
    return {
      evaporationC: t0,
      dewPointC,
      status: 'warn',
      message: 'Mäßige Vereisung: Der Verdampfer liegt unter Reifpunkt und Gefrierpunkt.',
    };
  }
  return { evaporationC: t0, dewPointC, status: 'ok', message: 'Keine Vereisung zu erwarten.' };
}
