import { memo, useCallback, useDeferredValue, useEffect, useId, useMemo, useState } from 'react';
import { ModuleHeader } from '../components/ModuleHeader';
import { SegmentedControl } from '../components/SegmentedControl';
import { SelectField } from '../components/SelectField';
import {
  ART_LABEL,
  LAMBDA_GRUPPE_LABEL,
  STUFE_LABEL,
  formatLambdaInfo,
  hatZusatzcode,
  passtZurArt,
  searchFehlercodes,
  type FehlercodeTreffer,
  type LambdaGruppe,
} from '../calc/fehlercodeSearch';
import { FEHLERCODE_GESAMT, loadFehlercodes } from '../data/fehlercodes';
import type {
  FehlerStufe,
  FehlercodeHersteller,
  FehlercodeHerstellerId,
  FehlercodeArt,
} from '../data/fehlercodes/types';

const SEITENGROESSE = 40;

type ArtFilter = FehlercodeArt | 'alle';
const ART_REIHENFOLGE: readonly FehlercodeArt[] = ['gas-oel', 'waermepumpe', 'biomasse', 'klima'];

/** Getönte Pill je Schwere: volle Farbe nur für Text, Fläche und Rand getönt. */
const ROT =
  'border-[var(--system-red-border)] bg-[var(--system-red-tint)] text-[var(--system-red)]';
const ORANGE =
  'border-[var(--system-orange-border)] bg-[var(--system-orange-tint)] text-[var(--system-orange)]';
const NEUTRAL =
  'border-[var(--border-separator)] bg-[var(--surface-inner-bg)] text-[var(--text-secondary)]';
const STUFE_KLASSE: Record<FehlerStufe, string> = {
  verriegelnd: ROT,
  stoerung: ROT,
  blockierend: ORANGE,
  anlage: ORANGE,
  warnung: ORANGE,
  wartung: NEUTRAL,
  info: NEUTRAL,
};

function StufePill({ stufe }: { stufe: FehlerStufe }) {
  const cls = STUFE_KLASSE[stufe];
  return (
    <span
      className={`inline-flex min-h-[26px] shrink-0 items-center whitespace-nowrap rounded-lg border px-2.5 text-[13px] font-semibold ${cls}`}
    >
      {STUFE_LABEL[stufe]}
    </span>
  );
}

function codeAnzeige(t: FehlercodeTreffer): string {
  const e = t.eintrag;
  if (hatZusatzcode(t.hersteller.id) && e.zusatz) return `${e.code} ${e.zusatz}`;
  if (t.lambdaInfo) return String(t.lambdaInfo.offset + t.lambdaInfo.nummer);
  return e.code;
}

function nebenzeile(t: FehlercodeTreffer, mitHersteller: boolean): string {
  const teile: string[] = [];
  if (mitHersteller) teile.push(t.hersteller.name);
  if (t.hersteller.id === 'lambda' && t.eintrag.zusatz) {
    const label = LAMBDA_GRUPPE_LABEL[t.eintrag.zusatz as LambdaGruppe];
    if (label) teile.push(label);
  }
  if (t.geraet) teile.push(t.geraet.name);
  return teile.join(', ');
}

interface CodeRowProps {
  itemKey: string;
  treffer: FehlercodeTreffer;
  mitHersteller: boolean;
  isOpen: boolean;
  onToggle: (key: string) => void;
}

const CodeRow = memo(function CodeRow({
  itemKey,
  treffer,
  mitHersteller,
  isOpen,
  onToggle,
}: CodeRowProps) {
  const contentId = useId();
  const { eintrag: e, geraet, hersteller, lambdaInfo } = treffer;
  const pruefung = (e.pruefung ?? []).filter((p) => p[0] || p[1]);
  const mitUrsache = pruefung.some((p) => p[0]);
  const mitZusatz = hatZusatzcode(hersteller.id) && Boolean(e.zusatz);
  const lambdaGruppe =
    hersteller.id === 'lambda' && e.zusatz
      ? LAMBDA_GRUPPE_LABEL[e.zusatz as LambdaGruppe]
      : undefined;
  const einstufung = e.klasse
    ? hatZusatzcode(hersteller.id) && /^\d{1,2}$/.test(e.klasse)
      ? `Störungsklasse ${e.klasse}`
      : e.klasse
    : '';
  const quellenStand = geraet
    ? [geraet.quelle.stand, e.seite ? `PDF-Seite ${e.seite}` : ''].filter(Boolean).join(', ')
    : '';

  return (
    <div
      className={`expander min-w-0 border-b border-[var(--border-separator)] ${
        isOpen ? 'is-open md:col-span-2' : ''
      } md:rounded-2xl md:border md:bg-[var(--bg-elevated)] md:px-3.5`}
    >
      <button
        type="button"
        onClick={() => onToggle(itemKey)}
        aria-expanded={isOpen}
        aria-controls={contentId}
        className="grid w-full grid-cols-[56px_1fr_44px] items-start gap-3 py-3.5 text-left active:opacity-75"
      >
        {e.ohneNummer ? (
          <span
            className="flex min-h-[40px] items-center justify-center text-[var(--accent)]"
            title="Meldung im Klartext, ohne Nummer"
          >
            <span className="material-symbols-rounded text-[22px]" aria-hidden="true">
              subject
            </span>
            <span className="sr-only">Meldung ohne Nummer</span>
          </span>
        ) : (
          <span className="flex min-h-[40px] flex-col items-center justify-center rounded-[10px] bg-[var(--accent-soft)] px-1 py-1 text-center font-mono text-[16px] font-bold leading-tight text-[var(--accent)] [overflow-wrap:anywhere]">
            {mitZusatz ? e.code : codeAnzeige(treffer)}
            {mitZusatz && (
              <span className="text-[12px] font-semibold opacity-85">{e.zusatz}</span>
            )}
          </span>
        )}
        <span className="min-w-0 pt-px">
          <span className="block text-[17px] font-semibold leading-snug text-[var(--text-primary)] [overflow-wrap:break-word]">
            {e.titel}
          </span>
          <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 [hyphens:manual]">
            {e.stufe && <StufePill stufe={e.stufe} />}
            <span className="min-w-0 text-[15px] text-[var(--text-secondary)]">
              {nebenzeile(treffer, mitHersteller)}
            </span>
          </span>
        </span>
        <span
          className="material-symbols-rounded -mt-0.5 flex h-11 w-11 items-center justify-center text-[26px] text-[var(--text-tertiary)]"
          style={{ transform: isOpen ? 'rotate(180deg)' : 'none' }}
          aria-hidden="true"
        >
          expand_more
        </span>
      </button>

      {isOpen && (
        <div id={contentId} className="expander-body">
          <div className="space-y-4 pb-5">
            {e.text && (
              <p className="text-[16px] leading-relaxed text-[var(--text-primary)]">{e.text}</p>
            )}

            <dl className="m-0 grid grid-cols-[minmax(96px,auto)_1fr] border-t border-[var(--border-separator)] [hyphens:manual]">
              {!e.ohneNummer && (
                <DetailZeile
                  label="Code"
                  value={mitZusatz ? `${e.code} (${e.zusatz})` : codeAnzeige(treffer)}
                  mono
                />
              )}
              {lambdaInfo && <DetailZeile label="Zerlegt" value={formatLambdaInfo(lambdaInfo)} />}
              {einstufung && <DetailZeile label="Einstufung" value={einstufung} />}
              {lambdaGruppe && !lambdaInfo && <DetailZeile label="Modul" value={lambdaGruppe} />}
              {mitHersteller && <DetailZeile label="Hersteller" value={hersteller.name} />}
              {geraet && <DetailZeile label="Gerät" value={geraet.name} />}
            </dl>

            {pruefung.length > 0 ? (
              <div>
                <h4 className="mb-2 text-[15px] font-semibold text-[var(--text-primary)]">
                  {mitUrsache ? 'Prüfen und beheben' : 'Mögliche Ursachen und Abhilfe'}
                </h4>
                <ul className="m-0 list-none border-t border-[var(--border-separator)] p-0">
                  {pruefung.map((p, i) => (
                    <li
                      key={i}
                      className="grid grid-cols-[24px_1fr] gap-2.5 border-b border-[var(--border-separator)] py-2.5"
                    >
                      <span
                        className="material-symbols-rounded mt-0.5 text-[20px] text-[var(--text-tertiary)]"
                        aria-hidden="true"
                      >
                        {p[0] ? 'search' : 'build'}
                      </span>
                      <div className="min-w-0 space-y-1.5 text-[15px] leading-relaxed">
                        {p[0] && (
                          <p className="text-[var(--text-secondary)]">
                            <span className="block text-[13px] font-semibold text-[var(--text-tertiary)]">
                              Ursache
                            </span>
                            {p[0]}
                          </p>
                        )}
                        {p[1] && (
                          <p className="font-medium text-[var(--text-primary)]">
                            {p[0] && (
                              <span className="block text-[13px] font-semibold text-[var(--text-tertiary)]">
                                Maßnahme
                              </span>
                            )}
                            {p[1]}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <Hinweis icon={hersteller.id === 'froeling' ? 'touch_app' : 'help'}>
                {hersteller.id === 'froeling'
                  ? 'Ursache und Abhilfe zeigt das Touchdisplay: Systemmenü › Diagnose › Aktuelle Störungsliste, Meldung antippen, Reiter „Behebung“.'
                  : 'Die Herstellerliste nennt zu diesem Code keine Ursache. Anleitung des Geräts prüfen oder den Werkskundendienst fragen.'}
              </Hinweis>
            )}

            {geraet?.hinweis && <Hinweis icon="info">{geraet.hinweis}</Hinweis>}

            {geraet && (
              <a
                href={geraet.quelle.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[56px] items-center gap-3 rounded-[var(--radius-control)] bg-[var(--surface-inner-bg)] py-2.5 pl-3.5 pr-1 text-inherit no-underline"
              >
                <span
                  className="material-symbols-rounded shrink-0 text-[22px] text-[var(--text-tertiary)]"
                  aria-hidden="true"
                >
                  description
                </span>
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  <span className="block text-[13px] text-[var(--text-tertiary)]">Quelle</span>
                  <span className="block text-[15px] font-medium text-[var(--text-primary)]">
                    {geraet.quelle.titel}
                  </span>
                  {quellenStand && (
                    <span className="mt-0.5 block text-[14px] text-[var(--text-secondary)]">
                      {quellenStand}
                    </span>
                  )}
                </span>
                <span
                  className="material-symbols-rounded flex h-11 w-11 shrink-0 items-center justify-center text-[22px] text-[var(--text-secondary)]"
                  aria-hidden="true"
                >
                  open_in_new
                </span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

/** Hinweis auf getönter Fläche mit Icon. */
function Hinweis({ icon, children }: { icon: string; children: string }) {
  return (
    <div
      role="note"
      className="flex items-start gap-2.5 rounded-[var(--radius-control)] bg-[var(--surface-inner-bg)] px-3.5 py-3 text-[15px] leading-relaxed text-[var(--text-secondary)]"
    >
      <span
        className="material-symbols-rounded mt-0.5 shrink-0 text-[20px] text-[var(--text-tertiary)]"
        aria-hidden="true"
      >
        {icon}
      </span>
      <p className="min-w-0">{children}</p>
    </div>
  );
}

/** Zeile der Detailliste: Bezeichnung links, Wert rechts. */
function DetailZeile({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <>
      <dt className="border-b border-[var(--border-separator)] py-2.5 pr-4 text-[15px] text-[var(--text-secondary)]">
        {label}
      </dt>
      <dd
        className={`min-w-0 border-b border-[var(--border-separator)] py-2.5 text-right text-[15px] text-[var(--text-primary)] ${
          mono ? 'font-mono font-semibold' : 'font-medium'
        }`}
      >
        {value}
      </dd>
    </>
  );
}

type LadeStatus = 'laden' | 'fertig' | 'fehler';

export interface FehlercodeSearchCalculatorProps {
  hersteller?: FehlercodeHerstellerId | 'all';
}

const TITEL: Record<FehlercodeHerstellerId | 'all', [string, string]> = {
  all: ['Fehlercodes (Gesamt)', 'Alle Hersteller nach Code oder Stichwort'],
  froeling: ['Fröling Fehlercodes', 'Lambdatronic 3200: Störmeldungen nach Fehler-ID'],
  broetje: ['Brötje Fehlercodes', 'WGB, BLW Eco und ISR-Plus: Codes mit Abhilfe'],
  lambda: ['Lambda Fehlercodes', 'EU08L bis EU35L: Fehlernummern mit Offset-Zerlegung'],
  bosch: ['Bosch Fehlercodes', 'EMS plus und Compress 5800i/6800i: Codes mit Prüfschritten'],
  buderus: ['Buderus Fehlercodes', 'EMS plus und Logatherm WLW176i: Codes mit Prüfschritten'],
  viessmann: [
    'Viessmann Fehlercodes',
    'Vitodens, Vitocal und Vitotronic: Störungscodes mit Maßnahme',
  ],
  vaillant: ['Vaillant Fehlercodes', 'ecoTEC, aroTHERM plus und Systemregler: Codes mit Abhilfe'],
  daikin: ['Daikin Fehlercodes', 'Wandgerät FTK-B/FTX-B: Codes mit möglichen Ursachen'],
  mitsubishi: [
    'Mitsubishi Electric Fehlercodes',
    'PUZ-ZM und PUZ-M: Codes, Blinkcodes und Maßnahmen',
  ],
};

const PLATZHALTER: Record<FehlercodeHerstellerId | 'all', string> = {
  all: 'Code oder Stichwort, z. B. 6A 227, E.04.10, Flamme',
  froeling: 'Fehler-ID oder Stichwort, z. B. 11, Saugzug',
  broetje: 'Code oder Stichwort, z. B. E.04.10, H06.24, 110',
  lambda: 'Fehlercode oder Stichwort, z. B. 1021, Durchfluss',
  bosch: 'Code oder Stichwort, z. B. EA 227, 2P 564, A01',
  buderus: 'Code oder Stichwort, z. B. 6A 227, 2P 564, A01',
  viessmann: 'Code oder Stichwort, z. B. F4, F.454, b7',
  vaillant: 'Code oder Stichwort, z. B. F.28, F.022, Fühler',
  daikin: 'Code oder Stichwort, z. B. U4, A5, Thermistor',
  mitsubishi: 'Code oder Stichwort, z. B. U4, F5 5201, Blinken',
};

export function FehlercodeSearchCalculator({
  hersteller = 'all',
}: FehlercodeSearchCalculatorProps) {
  const isAll = hersteller === 'all';
  const [daten, setDaten] = useState<FehlercodeHersteller[]>([]);
  const [status, setStatus] = useState<LadeStatus>('laden');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [art, setArt] = useState<ArtFilter>('alle');
  const [anzahl, setAnzahl] = useState(SEITENGROESSE);
  const [offen, setOffen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let aktiv = true;
    const ids = isAll ? FEHLERCODE_GESAMT.map((h) => h.id) : [hersteller];
    Promise.all(ids.map((id) => loadFehlercodes(id)))
      .then((d) => {
        if (!aktiv) return;
        setDaten(d);
        setStatus('fertig');
      })
      .catch(() => {
        if (aktiv) setStatus('fehler');
      });
    return () => {
      aktiv = false;
    };
  }, [hersteller, isAll]);

  /** Gerätearten, die in den geladenen Daten vorkommen (Auswahl nur bei mehr als einer). */
  const artOptionen = useMemo(() => {
    const vorhanden = new Set(daten.flatMap((h) => h.geraete.flatMap((g) => g.arten)));
    const arten = ART_REIHENFOLGE.filter((a) => vorhanden.has(a));
    if (arten.length < 2) return [];
    return [
      { value: 'alle' as ArtFilter, label: 'Alle Gerätearten' },
      ...arten.map((a) => ({ value: a as ArtFilter, label: ART_LABEL[a] })),
    ];
  }, [daten]);

  /** Filter-Chips: im Gesamtmodus die Hersteller, sonst die Geräte; nur passend zur Geräteart. */
  const chips = useMemo(() => {
    if (isAll) {
      const mitArt = new Set(
        daten.filter((h) => h.geraete.some((g) => passtZurArt(g, art))).map((h) => h.id)
      );
      return [
        { id: 'all', label: 'Alle' },
        ...FEHLERCODE_GESAMT.filter((h) => mitArt.has(h.id)).map((h) => ({
          id: h.id,
          label: h.label,
        })),
      ];
    }
    const g = (daten[0]?.geraete ?? []).filter((x) => passtZurArt(x, art));
    return g.length > 1
      ? [{ id: 'all', label: 'Alle Geräte' }, ...g.map((x) => ({ id: x.id, label: x.name }))]
      : [];
  }, [isAll, daten, art]);

  const deferredQuery = useDeferredValue(query);

  const ergebnis = useMemo(() => {
    const quelle = isAll && filter !== 'all' ? daten.filter((h) => h.id === filter) : daten;
    const r = searchFehlercodes(quelle, deferredQuery);
    const treffer = r.treffer.filter(
      (t) =>
        (isAll || filter === 'all' || t.eintrag.geraet === filter) && passtZurArt(t.geraet, art)
    );
    return { treffer, gesamt: treffer.length };
  }, [daten, deferredQuery, filter, isAll, art]);

  const toggleOffen = useCallback((key: string) => {
    setOffen((p) => ({ ...p, [key]: !p[key] }));
  }, []);

  const sichtbar = ergebnis.treffer.slice(0, anzahl);
  const [titel, untertitel] = TITEL[hersteller];

  const setzeQuery = (v: string) => {
    setQuery(v);
    setAnzahl(SEITENGROESSE);
  };
  const setzeFilter = (v: string) => {
    setFilter(v);
    setAnzahl(SEITENGROESSE);
  };
  const setzeArt = (v: ArtFilter) => {
    setArt(v);
    // Gewählter Hersteller bzw. gewähltes Gerät passt evtl. nicht mehr zur Art
    setFilter('all');
    setAnzahl(SEITENGROESSE);
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon="error"
        color="var(--cat-fehlercode)"
        title={titel}
        subtitle={untertitel}
      />

      <div className="search">
        <span className="material-symbols-rounded text-[22px]" aria-hidden="true">
          search
        </span>
        <input
          type="search"
          value={query}
          onChange={(ev) => setzeQuery(ev.target.value)}
          placeholder={PLATZHALTER[hersteller]}
          aria-label="Fehlercode suchen"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="characters"
          spellCheck={false}
          enterKeyHint="search"
          className="text-[16px] [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setzeQuery('')}
            aria-label="Suche leeren"
            className="-mr-2 flex min-h-[44px] min-w-[44px] items-center justify-center text-[var(--text-secondary)] active:opacity-75"
          >
            <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        )}
      </div>

      {artOptionen.length > 3 ? (
        <SelectField<ArtFilter>
          label="Geräteart"
          value={art}
          onChange={setzeArt}
          options={artOptionen}
        />
      ) : (
        artOptionen.length > 0 && (
          <SegmentedControl<ArtFilter>
            ariaLabel="Geräteart"
            value={art}
            onChange={setzeArt}
            options={artOptionen.map((o) => ({
              value: o.value,
              label: o.value === 'alle' ? 'Alle' : o.label,
            }))}
          />
        )
      )}

      {chips.length > 0 && (
        <div className="tab-strip">
          {chips.map((c) => {
            const aktiv = filter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setzeFilter(c.id)}
                aria-pressed={aktiv}
                className={`tab-pill touch-spring text-[14px] ${aktiv ? 'active' : ''}`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      )}

      {!isAll && daten[0] && (
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-[var(--radius-control)] bg-[var(--surface-inner-bg)] px-3.5 py-3 text-[15px] leading-relaxed text-[var(--text-secondary)]"
        >
          <span
            className="material-symbols-rounded shrink-0 text-[20px] text-[var(--text-tertiary)]"
            aria-hidden="true"
          >
            info
          </span>
          <p className="min-w-0">{daten[0].hinweis}</p>
        </div>
      )}

      {status === 'laden' && (
        <p className="text-[14px] text-[var(--text-secondary)]">Fehlercodes werden geladen …</p>
      )}
      {status === 'fehler' && (
        <p role="alert" className="text-[14px] text-[var(--system-red)]">
          Die Fehlercode-Tabelle konnte nicht geladen werden. Verbindung prüfen und das Modul neu
          öffnen.
        </p>
      )}

      {status === 'fertig' && (
        <section aria-live="polite" className="space-y-3">
          <p className="text-[13px] font-medium text-[var(--text-secondary)]">
            {query.trim() ? `${ergebnis.gesamt} Treffer` : `${ergebnis.gesamt} Codes`}
          </p>

          {ergebnis.gesamt === 0 ? (
            <p className="text-[14px] text-[var(--text-secondary)]">
              Kein Code gefunden. Code ohne Zusätze eingeben (z. B. „6A“) oder nach einem Stichwort
              wie „Flamme“ oder „Durchfluss“ suchen.
            </p>
          ) : (
            <div className="border-t border-[var(--border-separator)] md:grid md:grid-cols-2 md:items-start md:gap-3 md:border-t-0">
              {sichtbar.map((t, i) => {
                const key = `${t.hersteller.id}-${t.eintrag.geraet}-${t.eintrag.code}-${t.eintrag.zusatz ?? ''}-${i}`;
                return (
                  <CodeRow
                    key={key}
                    itemKey={key}
                    treffer={t}
                    mitHersteller={isAll}
                    isOpen={Boolean(offen[key])}
                    onToggle={toggleOffen}
                  />
                );
              })}
            </div>
          )}

          {ergebnis.gesamt > anzahl && (
            <button
              type="button"
              onClick={() => setAnzahl((n) => n + SEITENGROESSE)}
              className="liquid-surface-inner touch-spring flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-[var(--radius-control)] text-[15px] font-medium text-[var(--text-primary)] active:scale-[0.98]"
            >
              <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
                expand_more
              </span>
              {`Weitere ${Math.min(SEITENGROESSE, ergebnis.gesamt - anzahl)} von ${ergebnis.gesamt - anzahl} anzeigen`}
            </button>
          )}
        </section>
      )}
    </div>
  );
}

export function FehlercodeFroelingCalculator() {
  return <FehlercodeSearchCalculator hersteller="froeling" />;
}

export function FehlercodeBroetjeCalculator() {
  return <FehlercodeSearchCalculator hersteller="broetje" />;
}

export function FehlercodeLambdaCalculator() {
  return <FehlercodeSearchCalculator hersteller="lambda" />;
}

export function FehlercodeBoschCalculator() {
  return <FehlercodeSearchCalculator hersteller="bosch" />;
}

export function FehlercodeBuderusCalculator() {
  return <FehlercodeSearchCalculator hersteller="buderus" />;
}

export function FehlercodeViessmannCalculator() {
  return <FehlercodeSearchCalculator hersteller="viessmann" />;
}

export function FehlercodeVaillantCalculator() {
  return <FehlercodeSearchCalculator hersteller="vaillant" />;
}

export function FehlercodeDaikinCalculator() {
  return <FehlercodeSearchCalculator hersteller="daikin" />;
}

export function FehlercodeMitsubishiCalculator() {
  return <FehlercodeSearchCalculator hersteller="mitsubishi" />;
}
