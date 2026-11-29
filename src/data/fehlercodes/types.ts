/** Hersteller mit eigener Fehlercode-Tabelle. */
export type FehlercodeHerstellerId =
  | 'froeling'
  | 'broetje'
  | 'lambda'
  | 'bosch'
  | 'buderus'
  | 'viessmann'
  | 'vaillant'
  | 'daikin'
  | 'mitsubishi';

/** Geräteart für den Filter nach Art (Gas/Öl, Wärmepumpe, Biomasse, Klima). */
export type FehlercodeArt = 'gas-oel' | 'waermepumpe' | 'biomasse' | 'klima';

/**
 * Vereinheitlichte Schwere der Meldung über alle Hersteller.
 * - verriegelnd: Gerät aus, Reset von Hand nötig
 * - blockierend: Gerät zeitweise aus, startet selbst wieder
 * - anlage: Anlagenstörung, Gerät läuft eingeschränkt oder regelt ab
 * - stoerung: Störung/Alarm ohne genauere Einstufung im Dokument
 * - warnung: Gerät läuft weiter, Ursache prüfen
 * - wartung: Serviceanzeige
 * - info: Betriebs- oder Informationsmeldung, keine Störung
 */
export type FehlerStufe =
  'verriegelnd' | 'blockierend' | 'anlage' | 'stoerung' | 'warnung' | 'wartung' | 'info';

export interface FehlercodeQuelle {
  titel: string;
  url: string;
  stand: string;
}

export interface FehlercodeGeraet {
  id: string;
  name: string;
  /** Beschreibung im Wortlaut, z. B. „Gas-Brennwert-Wandgerät“. */
  art: string;
  /** Filterarten; Systemregler, die Kessel und Wärmepumpe steuern, haben mehrere. */
  arten: readonly FehlercodeArt[];
  hinweis?: string;
  quelle: FehlercodeQuelle;
}

export interface FehlercodeEintrag {
  /** Angezeigter Code, z. B. „6A“, „E.04.10“, „21“. */
  code: string;
  /** Weitere Codes derselben Meldung (z. B. Bereich F.1191…F.1195 beim Systemregler). */
  alias?: readonly string[];
  /** Meldung erscheint nur als Text im Display, `code` enthält dann den Meldungstext. */
  ohneNummer?: boolean;
  /** Zusatzcode (Bosch), Anzeigecode (Compress) oder Modulgruppe (Lambda). */
  zusatz?: string;
  /** ID aus `geraete`. */
  geraet: string;
  stufe?: FehlerStufe;
  /** Einstufung im Wortlaut des Herstellers, z. B. „Verriegelung“ oder Störungsklasse „4“. */
  klasse?: string;
  titel: string;
  text?: string;
  /** Prüfschritte als Paare [Ursache bzw. Prüfung, Maßnahme]; ein Feld darf leer sein. */
  pruefung?: readonly (readonly string[])[];
  /** PDF-Seite in der Quelle. */
  seite?: number;
}

export interface FehlercodeHersteller {
  id: FehlercodeHerstellerId;
  name: string;
  hinweis: string;
  geraete: readonly FehlercodeGeraet[];
  eintraege: readonly FehlercodeEintrag[];
}
