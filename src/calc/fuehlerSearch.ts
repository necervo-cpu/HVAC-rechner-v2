import {
  FUEHLER_DATEN,
  type FuehlerDaten,
  type FuehlerHersteller,
  type FuehlerItem,
  type FuehlerKennlinie,
  type FuehlerKennlinieWert,
  type FuehlerQuelle,
  type FuehlerRegler,
} from '../data/fuehlerData';

/**
 * Normalisiert einen Suchstring:
 * - Kleinschreibung
 * - Umlaute nach 'ae', 'oe', 'ue'
 * - 'ß' nach 'ss'
 * - Entfernt diakritische Zeichen
 */
export function normalizeSearch(str: string): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export interface InterpolationResult {
  temp: number;
  exact: boolean;
  outOfRange: boolean;
}

/**
 * Lineare Interpolation zwischen Tabellenwerten (Temperatur zu Ohm).
 * Funktioniert für NTC (abfallend) und PTC (ansteigend).
 */
export function interpolateTemperature(
  werte: readonly FuehlerKennlinieWert[] | undefined,
  measuredOhm: number
): InterpolationResult | null {
  if (!werte || werte.length < 2 || !Number.isFinite(measuredOhm) || measuredOhm <= 0) {
    return null;
  }

  // Exakter Treffer?
  const exact = werte.find((w) => Math.abs(w.ohm - measuredOhm) < 0.001);
  if (exact) {
    return { temp: exact.t, exact: true, outOfRange: false };
  }

  for (let i = 0; i < werte.length - 1; i++) {
    const w1 = werte[i];
    const w2 = werte[i + 1];
    const minOhm = Math.min(w1.ohm, w2.ohm);
    const maxOhm = Math.max(w1.ohm, w2.ohm);

    if (measuredOhm >= minOhm && measuredOhm <= maxOhm) {
      if (maxOhm === minOhm) {
        return { temp: w1.t, exact: true, outOfRange: false };
      }
      const fraction = (measuredOhm - w1.ohm) / (w2.ohm - w1.ohm);
      const temp = w1.t + fraction * (w2.t - w1.t);
      return { temp, exact: false, outOfRange: false };
    }
  }

  return { temp: NaN, exact: false, outOfRange: true };
}

export interface FuehlerSearchResultItem {
  fuehler: FuehlerItem;
  kennlinie: FuehlerKennlinie | null;
  quelle: FuehlerQuelle | null;
  exactMatch: boolean;
}

export interface FuehlerSearchReglerResult {
  regler: FuehlerRegler;
  items: FuehlerSearchResultItem[];
}

export interface FuehlerSearchHerstellerResult {
  hersteller: FuehlerHersteller;
  reglerList: FuehlerSearchReglerResult[];
  totalCount: number;
}

export interface FuehlerSearchOptions {
  /**
   * Nur Fühlername, Kürzel und Klemme durchsuchen (Herstellermodule).
   * Ohne diese Option zählen auch Regler, Modelle, Einbauort und Kennlinie.
   */
  nurNamen?: boolean;
  /** Optionaler Vorfilter auf einen bestimmten Hersteller (`'all'` = alle). */
  herstellerId?: string;
}

const TRENNER = /[-_./]+/g;

function ohneTrenner(s: string): string {
  return s.replace(TRENNER, '');
}

/** Zusammengeschriebene Variante der Eingabe: „x 37“ wird „x37“, „10 k“ wird „10k“. */
function zusammengeschrieben(normQuery: string): string {
  return normQuery.replace(/\b([a-z]{1,2})\s+(\d)/g, '$1$2').replace(/(\d)\s+(k|kohm)\b/g, '$1$2');
}

interface Heuhaufen {
  text: string;
  ohne: string;
}

const heuhaufenCache = {
  namen: new WeakMap<FuehlerItem, Heuhaufen>(),
  alle: new WeakMap<FuehlerItem, Heuhaufen>(),
};

function baueHeuhaufen(
  h: FuehlerHersteller,
  r: FuehlerRegler,
  f: FuehlerItem,
  kennlinie: FuehlerKennlinie | null,
  nurNamen: boolean
): Heuhaufen {
  const cache = nurNamen ? heuhaufenCache.namen : heuhaufenCache.alle;
  const vorhanden = cache.get(f);
  if (vorhanden) return vorhanden;
  const teile = nurNamen
    ? [f.name, f.kuerzel, f.klemme]
    : [
        f.suchtext,
        h.name,
        r.name,
        ...r.varianten,
        r.art,
        f.name,
        f.kuerzel,
        f.klemme,
        f.einbau,
        kennlinie?.name ?? '',
        kennlinie?.art ?? '',
        kennlinie?.nennwert ?? '',
      ];
  const text = normalizeSearch(teile.join(' '));
  const ergebnis = { text, ohne: ohneTrenner(text) };
  cache.set(f, ergebnis);
  return ergebnis;
}

/**
 * Durchsucht alle Fühler anhand der Suchbegriffe (UND-Verknüpfung).
 * Bei leerem Suchbegriff werden alle Fühler zurückgegeben.
 * Schreibweisen wie „x 37“, „X-37“ oder „10 k“ treffen dieselben Fühler wie „x37“ und „10k“.
 * Treffer, deren Kürzel oder Klemme genau einem Suchwort entspricht, stehen zuerst.
 */
export function searchFuehler(
  daten: FuehlerDaten = FUEHLER_DATEN,
  query: string = '',
  optionen: FuehlerSearchOptions = {}
): {
  herstellerResults: FuehlerSearchHerstellerResult[];
  totalMatches: number;
} {
  const nurNamen = optionen.nurNamen ?? false;
  const herstellerId = optionen.herstellerId;
  const normQuery = normalizeSearch(query);
  const worte = normQuery ? normQuery.split(/\s+/).filter(Boolean) : [];
  const zusammen = zusammengeschrieben(normQuery);
  const worteZ = zusammen && zusammen !== normQuery ? zusammen.split(/\s+/).filter(Boolean) : [];

  // Zusammengeschriebene Form („x37“ statt „x 37“) hat Vorrang, sonst gelten die Einzelwörter.
  if (worteZ.length > 0) {
    const ergebnis = durchsuche(daten, worteZ, nurNamen, herstellerId);
    if (ergebnis.totalMatches > 0) return ergebnis;
  }
  return durchsuche(daten, worte, nurNamen, herstellerId);
}

function durchsuche(
  daten: FuehlerDaten,
  worte: string[],
  nurNamen: boolean,
  herstellerId?: string
): { herstellerResults: FuehlerSearchHerstellerResult[]; totalMatches: number } {
  const herstellerResults: FuehlerSearchHerstellerResult[] = [];
  let totalMatches = 0;

  for (const h of daten.hersteller) {
    if (herstellerId && herstellerId !== 'all' && h.id !== herstellerId) continue;
    const matchingReglerList: FuehlerSearchReglerResult[] = [];

    for (const r of h.regler) {
      const matchingItems: FuehlerSearchResultItem[] = [];

      for (const f of r.fuehler) {
        const kennlinie = f.kennlinie ? (daten.kennlinien[f.kennlinie] ?? null) : null;
        let isMatch = true;
        let isExact = false;

        if (worte.length > 0) {
          const hh = baueHeuhaufen(h, r, f, kennlinie, nurNamen);
          isMatch = worte.every((w) => hh.text.includes(w) || hh.ohne.includes(ohneTrenner(w)));

          if (isMatch) {
            const kuerzelNorm = ohneTrenner(normalizeSearch(f.kuerzel));
            const klemmeNorm = ohneTrenner(normalizeSearch(f.klemme));
            isExact = worte.some((w) => {
              const wo = ohneTrenner(w);
              return (kuerzelNorm && kuerzelNorm === wo) || (klemmeNorm && klemmeNorm === wo);
            });
          }
        }

        if (isMatch) {
          const quelle = f.quelle ? (daten.quellen[f.quelle] ?? null) : null;
          matchingItems.push({ fuehler: f, kennlinie, quelle, exactMatch: isExact });
        }
      }

      if (matchingItems.length > 0) {
        // Exakte Treffer an den Anfang
        matchingItems.sort((a, b) => {
          if (a.exactMatch && !b.exactMatch) return -1;
          if (!a.exactMatch && b.exactMatch) return 1;
          return 0;
        });

        matchingReglerList.push({ regler: r, items: matchingItems });
        totalMatches += matchingItems.length;
      }
    }

    if (matchingReglerList.length > 0) {
      const count = matchingReglerList.reduce((sum, r) => sum + r.items.length, 0);
      herstellerResults.push({
        hersteller: h,
        reglerList: matchingReglerList,
        totalCount: count,
      });
    }
  }

  return {
    herstellerResults,
    totalMatches,
  };
}
