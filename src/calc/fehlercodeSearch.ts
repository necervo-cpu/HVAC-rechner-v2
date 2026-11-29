import type {
  FehlerStufe,
  FehlercodeArt,
  FehlercodeEintrag,
  FehlercodeGeraet,
  FehlercodeHersteller,
} from '../data/fehlercodes/types';

export const STUFE_LABEL: Record<FehlerStufe, string> = {
  verriegelnd: 'Verriegelnd',
  blockierend: 'Blockierend',
  anlage: 'Anlagenstörung',
  stoerung: 'Störung',
  warnung: 'Warnung',
  wartung: 'Wartung',
  info: 'Info',
};

export const ART_LABEL: Record<FehlercodeArt, string> = {
  'gas-oel': 'Gas/Öl',
  waermepumpe: 'Wärmepumpe',
  biomasse: 'Biomasse',
  klima: 'Klima',
};

/** Gehört das Gerät zur gewählten Art? „alle“ lässt alles durch. */
export function passtZurArt(
  geraet: FehlercodeGeraet | undefined,
  art: FehlercodeArt | 'alle'
): boolean {
  return art === 'alle' || Boolean(geraet?.arten.includes(art));
}

/** Code-Vergleich unabhängig von Groß-/Kleinschreibung, Leerzeichen, Punkten, Schrägstrichen. */
export function normalizeCode(input: string): string {
  return input.toUpperCase().replace(/[\s./\\_:-]+/g, '');
}

/** Hersteller mit Störungscode plus Zusatzcode (EMS „6A 227“, Mitsubishi „F5 5201“). */
export function hatZusatzcode(herstellerId: string): boolean {
  return herstellerId === 'bosch' || herstellerId === 'buderus' || herstellerId === 'mitsubishi';
}

/** Vaillant: „F28“, „F.28“ und „F.028“ meinen denselben Code (ältere Displays zweistellig). */
function ohneFuehrendeNullen(code: string): string {
  return code.replace(/^([A-Z])0+(?=\d)/, '$1');
}

/** Text-Vergleich: klein, Umlaute gefaltet (ä = ae), Trennzeichen zu Leerzeichen. */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[\s,;()„“"']+/g, ' ')
    .trim();
}

export type LambdaGruppe =
  'heizkreis' | 'boiler' | 'puffer' | 'solar' | 'waermepumpe' | 'ambient' | 'emanager' | 'system';

export const LAMBDA_GRUPPE_LABEL: Record<LambdaGruppe, string> = {
  heizkreis: 'Heizkreis',
  boiler: 'Boiler',
  puffer: 'Puffer',
  solar: 'Solar',
  waermepumpe: 'Wärmepumpe',
  ambient: 'Ambient (Außenfühler)',
  emanager: 'E-Manager',
  system: 'System',
};

export interface LambdaCodeInfo {
  gruppe: LambdaGruppe;
  /** Laufende Nummer des Moduls, z. B. Heizkreis 2. */
  instanz: number;
  /** Fehlernummer innerhalb der Gruppe. */
  nummer: number;
  offset: number;
}

interface LambdaBereich {
  gruppe: LambdaGruppe;
  offsets: readonly number[];
  /** Höchste Fehlernummer innerhalb der Gruppe. */
  maxNummer: number;
}

/** Fehlernummernoffset laut Lambda-Anleitung EU-L, Kap. 14.1. */
const LAMBDA_BEREICHE: readonly LambdaBereich[] = [
  { gruppe: 'heizkreis', offsets: Array.from({ length: 12 }, (_, i) => 1 + i * 5), maxNummer: 4 },
  { gruppe: 'boiler', offsets: [151, 161, 171, 181, 191], maxNummer: 9 },
  { gruppe: 'puffer', offsets: [201, 206, 211, 216, 221], maxNummer: 4 },
  { gruppe: 'ambient', offsets: [251], maxNummer: 9 },
  { gruppe: 'solar', offsets: [261, 266], maxNummer: 4 },
  { gruppe: 'emanager', offsets: [501], maxNummer: 99 },
  { gruppe: 'waermepumpe', offsets: [1000, 2000, 3000, 4000, 5000], maxNummer: 999 },
  { gruppe: 'system', offsets: [15000], maxNummer: 999 },
];

/** Zerlegt einen angezeigten Lambda-Fehlercode (z. B. 1021) in Modul und Fehlernummer. */
export function decodeLambdaCode(code: number): LambdaCodeInfo | null {
  if (!Number.isInteger(code) || code < 1) return null;
  for (const b of LAMBDA_BEREICHE) {
    for (let i = 0; i < b.offsets.length; i++) {
      const nummer = code - b.offsets[i];
      if (nummer >= 0 && nummer <= b.maxNummer) {
        return { gruppe: b.gruppe, instanz: i + 1, nummer, offset: b.offsets[i] };
      }
    }
  }
  return null;
}

export function formatLambdaInfo(info: LambdaCodeInfo): string {
  const label = LAMBDA_GRUPPE_LABEL[info.gruppe];
  const mehrere = LAMBDA_BEREICHE.find((b) => b.gruppe === info.gruppe)!.offsets.length > 1;
  return `${label}${mehrere ? ` ${info.instanz}` : ''}, Fehlernummer ${info.nummer} (Offset ${info.offset})`;
}

export interface FehlercodeTreffer {
  hersteller: FehlercodeHersteller;
  eintrag: FehlercodeEintrag;
  geraet: FehlercodeGeraet | undefined;
  /** Gesetzt, wenn der Treffer über die Lambda-Offset-Zerlegung gefunden wurde. */
  lambdaInfo?: LambdaCodeInfo;
  score: number;
}

export interface FehlercodeSuchergebnis {
  treffer: FehlercodeTreffer[];
  /** Anzahl aller Treffer vor einer Begrenzung. */
  gesamt: number;
}

function heuhaufen(e: FehlercodeEintrag, g: FehlercodeGeraet | undefined): string {
  const teile = [e.titel, e.text ?? '', e.klasse ?? '', g?.name ?? '', g?.art ?? ''];
  for (const p of e.pruefung ?? []) teile.push(...p);
  return normalizeText(teile.join(' '));
}

const textCache = new WeakMap<FehlercodeEintrag, string>();

function bewerte(
  e: FehlercodeEintrag,
  g: FehlercodeGeraet | undefined,
  herstellerId: string,
  qCode: string,
  tokens: string[],
  lambda: LambdaCodeInfo | null
): { score: number; lambdaInfo?: LambdaCodeInfo } {
  // Klartext-Meldungen haben keinen Code, sie werden nur über den Text gefunden.
  const code = e.ohneNummer ? '' : normalizeCode(e.code);
  const zusatz = e.zusatz ? normalizeCode(e.zusatz) : '';

  if (qCode && e.alias?.some((a) => normalizeCode(a) === qCode)) return { score: 90 };
  if (qCode && code) {
    if (herstellerId === 'lambda' && lambda) {
      if (e.zusatz === lambda.gruppe && code === String(lambda.nummer)) {
        return { score: 95, lambdaInfo: lambda };
      }
    }
    if (zusatz && hatZusatzcode(herstellerId) && code + zusatz === qCode) return { score: 100 };
    if (code === qCode) return { score: 90 };
    if (
      herstellerId === 'vaillant' &&
      /^[A-Z]\d+$/.test(qCode) &&
      ohneFuehrendeNullen(code) === ohneFuehrendeNullen(qCode)
    ) {
      return { score: 90 };
    }
    if (hatZusatzcode(herstellerId) && zusatz === qCode && /^\d{3,4}$/.test(qCode)) {
      return { score: 85 };
    }
    if (qCode.length >= 2 && /[A-Z]/.test(qCode) && code.startsWith(qCode)) return { score: 60 };
  }

  if (tokens.length === 0) return { score: 0 };
  let text = textCache.get(e);
  if (text === undefined) {
    text = heuhaufen(e, g);
    textCache.set(e, text);
  }
  if (!tokens.every((t) => text.includes(t))) return { score: 0 };
  const titel = normalizeText(e.titel);
  return { score: tokens.every((t) => titel.includes(t)) ? 40 : 30 };
}

/**
 * Durchsucht die geladenen Hersteller-Tabellen.
 * Leere Suche liefert alle Einträge in Tabellenreihenfolge.
 * Treffer auf Code oder Code+Zusatzcode stehen vor reinen Text-Treffern.
 */
export function searchFehlercodes(
  datensaetze: readonly FehlercodeHersteller[],
  query: string,
  limit = Number.POSITIVE_INFINITY
): FehlercodeSuchergebnis {
  const q = query.trim();
  const qCode = normalizeCode(q);
  const tokens = normalizeText(q).split(' ').filter(Boolean);
  const lambda = /^\d{1,5}$/.test(qCode) ? decodeLambdaCode(Number(qCode)) : null;

  const treffer: FehlercodeTreffer[] = [];
  for (const h of datensaetze) {
    const geraete = new Map(h.geraete.map((g) => [g.id, g]));
    for (const e of h.eintraege) {
      const geraet = geraete.get(e.geraet);
      if (!q) {
        treffer.push({ hersteller: h, eintrag: e, geraet, score: 0 });
        continue;
      }
      const r = bewerte(e, geraet, h.id, qCode, tokens, lambda);
      if (r.score > 0)
        treffer.push({
          hersteller: h,
          eintrag: e,
          geraet,
          score: r.score,
          lambdaInfo: r.lambdaInfo,
        });
    }
  }
  if (q) treffer.sort((a, b) => b.score - a.score);
  return { treffer: treffer.slice(0, limit), gesamt: treffer.length };
}
