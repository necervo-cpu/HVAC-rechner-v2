import type { FehlercodeHersteller, FehlercodeHerstellerId } from './types';

export interface FehlercodeHerstellerEintrag {
  id: FehlercodeHerstellerId;
  name: string;
  /**
   * Gesetzt, wenn der Hersteller dieselbe Tabelle wie ein anderer nutzt.
   * Die Gesamtsuche lädt ihn dann nicht doppelt und zeigt ihn beim anderen mit an.
   */
  gleicheDatenWie?: FehlercodeHerstellerId;
}

export const FEHLERCODE_HERSTELLER: readonly FehlercodeHerstellerEintrag[] = [
  { id: 'froeling', name: 'Fröling' },
  { id: 'broetje', name: 'Brötje' },
  { id: 'lambda', name: 'Lambda' },
  { id: 'bosch', name: 'Bosch' },
  { id: 'buderus', name: 'Buderus', gleicheDatenWie: 'bosch' },
  { id: 'viessmann', name: 'Viessmann' },
  { id: 'vaillant', name: 'Vaillant' },
  { id: 'daikin', name: 'Daikin' },
  { id: 'mitsubishi', name: 'Mitsubishi Electric' },
];

/** Hersteller der Gesamtsuche, mit Chip-Beschriftung (z. B. „Bosch / Buderus“). */
export const FEHLERCODE_GESAMT: readonly { id: FehlercodeHerstellerId; label: string }[] =
  FEHLERCODE_HERSTELLER.filter((h) => !h.gleicheDatenWie).map((h) => ({
    id: h.id,
    label: [
      h.name,
      ...FEHLERCODE_HERSTELLER.filter((a) => a.gleicheDatenWie === h.id).map((a) => a.name),
    ].join(' / '),
  }));

/** Lädt die Tabelle eines Herstellers erst bei Bedarf (eigener Chunk je Hersteller). */
export function loadFehlercodes(id: FehlercodeHerstellerId): Promise<FehlercodeHersteller> {
  switch (id) {
    case 'froeling':
      return import('./fehlercodesFroeling').then((m) => m.FEHLERCODES_FROELING);
    case 'broetje':
      return import('./fehlercodesBroetje').then((m) => m.FEHLERCODES_BROETJE);
    case 'lambda':
      return import('./fehlercodesLambda').then((m) => m.FEHLERCODES_LAMBDA);
    case 'bosch':
      return import('./fehlercodesBosch').then((m) => m.FEHLERCODES_BOSCH);
    case 'buderus':
      return import('./fehlercodesBuderus').then((m) => m.FEHLERCODES_BUDERUS);
    case 'viessmann':
      return import('./fehlercodesViessmann').then((m) => m.FEHLERCODES_VIESSMANN);
    case 'vaillant':
      return import('./fehlercodesVaillant').then((m) => m.FEHLERCODES_VAILLANT);
    case 'daikin':
      return import('./fehlercodesDaikin').then((m) => m.FEHLERCODES_DAIKIN);
    case 'mitsubishi':
      return import('./fehlercodesMitsubishi').then((m) => m.FEHLERCODES_MITSUBISHI);
  }
}
