/** Druckerhöhungsanlage (DEA) für Trinkwasser. Reine Rechenlogik. */

import { M_PER_BAR } from './npshCheck';

export interface BoosterInput {
  /** Geodätische Höhe bis zum höchsten Verbraucher in m */
  heightM: number;
  /** Mindest-Fließdruck am höchsten Verbraucher in bar */
  flowPressureBar: number;
  /** Rohr- und Armaturenverluste in bar */
  lossBar: number;
  /** Minimaler Zulaufdruck des Versorgers in bar */
  inletBar: number;
}

export interface BoosterResult {
  /** Benötigte Druckerhöhung, nie kleiner als 0 */
  deltaPBar: number;
  headM: number;
  required: boolean;
  /** Restdruck am höchsten Verbraucher ohne bzw. mit Anlage */
  restWithoutBar: number;
  restWithBar: number;
}

export function calculateBooster(i: BoosterInput): BoosterResult {
  if (![i.heightM, i.flowPressureBar, i.lossBar, i.inletBar].every(Number.isFinite))
    throw new Error('Bitte gültige Zahlen eingeben.');
  if (i.heightM < 0) throw new Error('Geodätische Höhe darf nicht negativ sein.');
  if (i.flowPressureBar < 0 || i.lossBar < 0 || i.inletBar < 0)
    throw new Error('Drücke dürfen nicht negativ sein.');
  const raw = i.heightM / M_PER_BAR + i.flowPressureBar + i.lossBar - i.inletBar;
  const required = raw > 0;
  const deltaPBar = required ? raw : 0;
  const restWithoutBar = i.inletBar - i.heightM / M_PER_BAR - i.lossBar;
  return {
    deltaPBar,
    headM: deltaPBar * M_PER_BAR,
    required,
    restWithoutBar,
    restWithBar: restWithoutBar + deltaPBar,
  };
}
