import { memo, useCallback, useDeferredValue, useId, useMemo, useState } from 'react';
import {
  interpolateTemperature,
  searchFuehler,
  type FuehlerSearchResultItem,
} from '../calc/fuehlerSearch';
import { FUEHLER_DATEN } from '../data/fuehlerData';
import { parseDecimalInput } from '../lib/numberFormat';
import { ModuleHeader } from '../components/ModuleHeader';
import { SelectField } from '../components/SelectField';

/** Einheit hinter einem Zahlenwert: kleiner und in Sekundärfarbe, mit Leerzeichen davor. */
function Einheit({ children }: { children: string }) {
  return <span className="text-[12px] font-medium text-[var(--text-secondary)]"> {children}</span>;
}

function formatOhmDisplay(ohm: number): string {
  if (!Number.isFinite(ohm)) return '—';
  const parts = ohm.toString().split('.');
  let intStr = parts[0];
  if (intStr.length >= 5) {
    intStr = intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
  return parts.length > 1 ? `${intStr},${parts[1]}` : intStr;
}

/** Name „A (B)“ für die Anzeige in Titel A und Unterzeile B teilen. Die Daten bleiben unverändert. */
function splitName(name: string): [string, string] {
  const m = name.match(/^(.*?)\s*\((.+)\)\s*$/);
  return m ? [m[1], m[2]] : [name, ''];
}

/** Hinweis auf getönter Fläche mit Icon und fett gesetztem Kurztitel. */
function Hinweis({ icon, titel, children }: { icon: string; titel: string; children: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-[var(--radius-control)] bg-[var(--surface-inner-bg)] px-3.5 py-3 text-[15px] leading-relaxed text-[var(--text-secondary)]">
      <span
        className="material-symbols-rounded mt-0.5 shrink-0 text-[20px] text-[var(--text-tertiary)]"
        aria-hidden="true"
      >
        {icon}
      </span>
      <p className="min-w-0">
        <span className="font-semibold text-[var(--text-primary)]">{titel}: </span>
        {children}
      </p>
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

interface SensorRowProps {
  itemKey: string;
  item: FuehlerSearchResultItem;
  isOpen: boolean;
  onToggle: (key: string) => void;
}

const SensorRow = memo(function SensorRow({ itemKey, item, isOpen, onToggle }: SensorRowProps) {
  const { fuehler, kennlinie, quelle } = item;
  const isOffen = fuehler.status === 'offen' || !kennlinie;
  const [measuredResInput, setMeasuredResInput] = useState<string>('');
  const contentId = useId();
  const inputId = useId();
  const [titel, zusatz] = splitName(fuehler.name);
  const hatKuerzel = Boolean(fuehler.kuerzel && fuehler.kuerzel !== '–');

  const measuredResNum = parseDecimalInput(measuredResInput);
  const interpResult = useMemo(() => {
    if (measuredResNum === null || !kennlinie || kennlinie.werte.length < 2) {
      return null;
    }
    return interpolateTemperature(kennlinie.werte, measuredResNum);
  }, [kennlinie, measuredResNum]);

  // Schnellauswahl für typische Prüfpunkte aus der Kennlinie
  const quickPoints = useMemo(() => {
    if (!kennlinie || !kennlinie.werte) return [];
    const targets = [0, 20, 25, 50, 60];
    return kennlinie.werte.filter((w) => targets.includes(w.t)).slice(0, 4);
  }, [kennlinie]);

  // Tabellenzeile, die der berechneten Temperatur am nächsten liegt
  const naechsterTabellenwert = useMemo(() => {
    if (!kennlinie || !interpResult || interpResult.outOfRange) return null;
    return kennlinie.werte.reduce((a, w) =>
      Math.abs(w.t - interpResult.temp) < Math.abs(a.t - interpResult.temp) ? w : a
    ).t;
  }, [kennlinie, interpResult]);

  const metaZeile = isOffen
    ? 'Keine Kennlinie hinterlegt'
    : [kennlinie?.name, fuehler.einbau].filter(Boolean).join(', ');

  return (
    <div
      className={`expander min-w-0 border-b border-[var(--border-separator)] ${
        isOpen ? 'is-open md:col-span-2' : ''
      } md:rounded-2xl md:border md:bg-[var(--bg-elevated)] md:px-4`}
    >
      <button
        type="button"
        onClick={() => onToggle(itemKey)}
        aria-expanded={isOpen}
        aria-controls={contentId}
        className="grid w-full grid-cols-[1fr_44px] items-start gap-2 py-3.5 text-left active:opacity-75"
      >
        <span className="min-w-0">
          <span className="block text-[17px] font-semibold leading-snug text-[var(--text-primary)]">
            {titel}
          </span>
          {zusatz && (
            <span className="mt-px block text-[15px] font-medium text-[var(--text-secondary)]">
              {zusatz}
            </span>
          )}
          <span className="mt-2 flex flex-wrap gap-1.5">
            {fuehler.klemme && (
              <span className="inline-flex min-h-[28px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--accent-soft)] px-2.5 text-[14px] font-medium text-[var(--text-secondary)]">
                Klemme
                <span className="font-mono font-semibold text-[var(--accent)]">
                  {fuehler.klemme}
                </span>
              </span>
            )}
            {hatKuerzel && (
              <span className="inline-flex min-h-[28px] items-center whitespace-nowrap rounded-lg bg-[var(--surface-inner-bg)] px-2.5 font-mono text-[14px] font-semibold text-[var(--text-primary)]">
                {fuehler.kuerzel}
              </span>
            )}
            {isOffen ? (
              <span className="inline-flex min-h-[28px] items-center whitespace-nowrap rounded-lg bg-[var(--system-orange-tint)] px-2.5 text-[14px] font-semibold text-[var(--system-orange)]">
                Nicht belegt
              </span>
            ) : (
              <span className="inline-flex min-h-[28px] items-center whitespace-nowrap rounded-lg bg-[var(--surface-inner-bg)] px-2.5 text-[14px] font-medium text-[var(--text-secondary)]">
                {kennlinie?.art ?? 'Fühler'}
              </span>
            )}
          </span>
          {metaZeile && (
            <span className="mt-2 block text-[15px] text-[var(--text-secondary)]">{metaZeile}</span>
          )}
        </span>
        <span
          className="material-symbols-rounded -mt-2.5 flex h-11 w-11 items-center justify-center text-[26px] text-[var(--text-tertiary)]"
          style={{ transform: isOpen ? 'rotate(180deg)' : 'none' }}
          aria-hidden="true"
        >
          expand_more
        </span>
      </button>

      {isOpen && (
        <div id={contentId} className="expander-body">
          <div className="space-y-4 pb-5">
          {isOffen && (
            <div
              role="note"
              className="flex items-start gap-2.5 rounded-[var(--radius-control)] border border-[var(--system-orange-border)] bg-[var(--system-orange-tint)] px-3.5 py-3 text-[15px] leading-relaxed text-[var(--text-primary)]"
            >
              <span
                className="material-symbols-rounded mt-0.5 shrink-0 text-[20px] text-[var(--system-orange)]"
                aria-hidden="true"
              >
                warning
              </span>
              <p className="min-w-0">
                <span className="font-semibold text-[var(--system-orange)]">Nicht belegt. </span>
                Die Herstellerunterlage nennt dazu keine Angabe. Am Fühler messen oder beim Hersteller
                nachfragen.
              </p>
            </div>
          )}

          <dl className="m-0 grid grid-cols-[minmax(96px,auto)_1fr] border-t border-[var(--border-separator)]">
            {fuehler.klemme && <DetailZeile label="Klemme" value={fuehler.klemme} mono />}
            {hatKuerzel && <DetailZeile label="Kürzel" value={fuehler.kuerzel} mono />}
            {kennlinie && (
              <>
                <DetailZeile label="Fühlertyp" value={kennlinie.name} />
                <DetailZeile label="Kennlinie" value={kennlinie.art} />
                {kennlinie.nennwert && <DetailZeile label="Nennwert" value={kennlinie.nennwert} />}
              </>
            )}
            <DetailZeile label="Einbauort" value={fuehler.einbau || '–'} />
          </dl>

          {fuehler.hinweis && (
            <Hinweis icon="info" titel="Fühler">
              {fuehler.hinweis}
            </Hinweis>
          )}
          {kennlinie?.hinweis && (
            <Hinweis icon="tune" titel="Kennlinie">
              {kennlinie.hinweis}
            </Hinweis>
          )}

          {/* Messwert-Prüfung mit linearer Interpolation */}
          {kennlinie && kennlinie.werte.length >= 2 && (
            <div className="pt-2">
              <label
                htmlFor={inputId}
                className="mb-2 block text-[15px] font-semibold text-[var(--text-primary)]"
              >
                Multimeter-Messwert
              </label>
              <div className="flex min-h-[52px] items-center rounded-xl border border-transparent bg-[var(--surface-inner-bg)] focus-within:border-[var(--accent-border)]">
                <input
                  id={inputId}
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={measuredResInput}
                  onChange={(e) => setMeasuredResInput(e.target.value)}
                  onFocus={(e) => e.currentTarget.select()}
                  onClick={(e) => e.currentTarget.select()}
                  className="h-[52px] min-w-0 flex-1 appearance-none border-0 bg-transparent pl-4 pr-2 text-right font-mono text-[18px] font-semibold tabular-nums text-[var(--text-primary)] outline-none"
                />
                {measuredResInput && (
                  <button
                    type="button"
                    onClick={() => setMeasuredResInput('')}
                    aria-label="Messwert leeren"
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--text-secondary)] active:opacity-75"
                  >
                    <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                )}
                <span className="whitespace-nowrap pr-4 text-[15px] font-medium text-[var(--text-secondary)]">
                  Ω
                </span>
              </div>

              {quickPoints.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Prüfwerte">
                  {quickPoints.map((qp) => (
                    <button
                      key={qp.t}
                      type="button"
                      onClick={() => setMeasuredResInput(String(qp.ohm).replace('.', ','))}
                      className="flex min-h-[44px] items-center gap-1 rounded-full bg-[var(--surface-inner-bg)] px-3.5 text-[14px] tabular-nums text-[var(--text-secondary)] active:opacity-75"
                    >
                      <span className="font-semibold text-[var(--text-primary)]">
                        {qp.t}
                        <Einheit>°C</Einheit>
                      </span>
                      <span className="font-mono">
                        {formatOhmDisplay(qp.ohm)}
                        <Einheit>Ω</Einheit>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div aria-live="polite">
                {interpResult && (
                  <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3 rounded-[var(--radius-control)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-3.5">
                    {interpResult.outOfRange ? (
                      <span className="text-[15px] font-semibold text-[var(--system-orange)]">
                        Messwert liegt außerhalb der Herstellertabelle.
                      </span>
                    ) : (
                      <>
                        <span className="text-[15px] text-[var(--text-secondary)]">
                          {interpResult.exact ? 'Exakter Tabellenwert' : 'Interpolierte Temperatur'}
                        </span>
                        <span className="font-mono text-[28px] font-bold tabular-nums text-[var(--text-primary)]">
                          {interpResult.temp.toFixed(1).replace('.', ',')}
                          <span className="font-sans text-[17px] font-medium text-[var(--text-secondary)]">
                            {' '}
                            °C
                          </span>
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Widerstandstabelle */}
          {kennlinie && kennlinie.werte.length > 0 && (
            <div className="pt-2">
              <p className="mb-2 text-[15px] font-semibold text-[var(--text-primary)]">
                Widerstandstabelle{' '}
                <span className="font-normal text-[var(--text-secondary)]">
                  ({kennlinie.werte.length} Stützpunkte)
                </span>
              </p>
              <div className="max-h-[280px] overflow-y-auto border-y border-[var(--border-separator)]">
                <table className="w-full border-collapse tabular-nums">
                  <thead>
                    <tr>
                      <th
                        scope="col"
                        className="sticky top-0 border-b border-[var(--border-separator)] bg-[var(--bg-canvas)] px-1 py-2 text-left text-[13px] font-semibold text-[var(--text-secondary)] md:bg-[var(--bg-elevated)]"
                      >
                        Temperatur
                      </th>
                      <th
                        scope="col"
                        className="sticky top-0 border-b border-[var(--border-separator)] bg-[var(--bg-canvas)] px-1 py-2 text-right text-[13px] font-semibold text-[var(--text-secondary)] md:bg-[var(--bg-elevated)]"
                      >
                        Widerstand
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {kennlinie.werte.map((w) => (
                      <tr
                        key={w.t}
                        className={`border-b border-[var(--border-separator)] last:border-b-0 ${
                          naechsterTabellenwert === w.t ? 'bg-[var(--accent-soft)]' : ''
                        }`}
                      >
                        <td className="px-1 py-2 text-left text-[15px] text-[var(--text-primary)]">
                          {w.t}
                          <Einheit>°C</Einheit>
                        </td>
                        <td className="px-1 py-2 text-right font-mono text-[15px] font-medium text-[var(--text-primary)]">
                          {formatOhmDisplay(w.ohm)}
                          <Einheit>Ω</Einheit>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Quelle */}
          {(quelle || kennlinie?.quelle) &&
            (quelle?.url ? (
              <a
                href={quelle.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[56px] items-center gap-3 rounded-[var(--radius-control)] bg-[var(--surface-inner-bg)] py-2.5 pl-3.5 pr-1 text-inherit no-underline"
              >
                <QuelleInhalt titel={quelle.titel} />
                <span
                  className="material-symbols-rounded flex h-11 w-11 shrink-0 items-center justify-center text-[22px] text-[var(--text-secondary)]"
                  aria-hidden="true"
                >
                  open_in_new
                </span>
              </a>
            ) : (
              <div className="flex min-h-[56px] items-center gap-3 rounded-[var(--radius-control)] bg-[var(--surface-inner-bg)] px-3.5 py-2.5">
                <QuelleInhalt titel={quelle?.titel ?? kennlinie?.quelle ?? '–'} />
              </div>
            ))}
        </div>
      </div>
      )}
    </div>
  );
});

function QuelleInhalt({ titel }: { titel: string }) {
  return (
    <>
      <span
        className="material-symbols-rounded shrink-0 text-[22px] text-[var(--text-tertiary)]"
        aria-hidden="true"
      >
        description
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] text-[var(--text-tertiary)]">Quelle</span>
        <span className="block text-[15px] font-medium text-[var(--text-primary)]">{titel}</span>
      </span>
    </>
  );
}

export interface FuehlerSearchCalculatorProps {
  initialHersteller?: 'all' | 'froeling' | 'broetje' | 'lambda' | 'bosch';
  title?: string;
  subtitle?: string;
}

export function FuehlerSearchCalculator({
  initialHersteller = 'all',
  title = 'Temperaturfühler nach Hersteller & Regler',
  subtitle = 'Fröling, Brötje, Lambda & Bosch – Klemmen, Kennlinien & Tabellen',
}: FuehlerSearchCalculatorProps = {}) {
  const isHerstellerView = initialHersteller !== 'all';
  const [query, setQuery] = useState<string>('');
  const deferredQuery = useDeferredValue(query);
  const [selectedHersteller, setSelectedHersteller] = useState<string>(initialHersteller);
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  // Im Herstellermodul zählt nur der Name (Fühlername, Kürzel, Klemme), in der Gesamtsuche alles.
  const { herstellerResults: filteredHerstellerResults, totalMatches: filteredMatches } = useMemo(
    () =>
      searchFuehler(FUEHLER_DATEN, deferredQuery, {
        nurNamen: isHerstellerView,
        herstellerId: selectedHersteller,
      }),
    [deferredQuery, isHerstellerView, selectedHersteller]
  );

  const herstellerGesamt = useMemo(
    () => FUEHLER_DATEN.hersteller.find((h) => h.id === initialHersteller)?.regler,
    [initialHersteller]
  );
  const gesamtAnzahlHersteller = useMemo(
    () => (herstellerGesamt ?? []).reduce((n, r) => n + r.fuehler.length, 0),
    [herstellerGesamt]
  );

  const toggleItem = useCallback((key: string) => {
    setOpenItems((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }, []);

  const herstellerOptions = [
    { value: 'all', label: 'Alle Hersteller' },
    { value: 'froeling', label: 'Fröling' },
    { value: 'broetje', label: 'Brötje' },
    { value: 'lambda', label: 'Lambda' },
    { value: 'bosch', label: 'Bosch' },
  ];

  const currentTitle = useMemo(() => {
    if (selectedHersteller === 'froeling') return 'Fröling Temperaturfühler';
    if (selectedHersteller === 'broetje') return 'Brötje Temperaturfühler';
    if (selectedHersteller === 'lambda') return 'Lambda Temperaturfühler';
    if (selectedHersteller === 'bosch') return 'Bosch Temperaturfühler';
    return title;
  }, [selectedHersteller, title]);

  const currentSubtitle = useMemo(() => {
    if (selectedHersteller === 'froeling')
      return 'Lambdatronic 3200 & 5000 – Kesselfühler, Puffer & Raumgeräte';
    if (selectedHersteller === 'broetje')
      return 'ISR-Plus, WGB EVO & BLW NEO – QAC 34, NTC & PT1000';
    if (selectedHersteller === 'lambda')
      return 'EU-08L & EU-L – Klemmen X1–X37, PT1000 & Steuerung';
    if (selectedHersteller === 'bosch')
      return 'Junkers & Buderus (CW 400, CS 7000i) – NTC 10k, NTC 12k & Zubehör';
    return subtitle;
  }, [selectedHersteller, subtitle]);

  return (
    <div className="space-y-6">
      <ModuleHeader
        icon="sensors"
        color="var(--cat-fuehler)"
        title={currentTitle}
        subtitle={currentSubtitle}
      />

      {/* Suchfeld in jeder Ansicht; Hersteller-Auswahl nur in der Gesamtsuche */}
      <div className="search">
        <span className="material-symbols-rounded text-[22px]" aria-hidden="true">
          search
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            isHerstellerView
              ? 'Fühlername, z. B. Puffer oder X31'
              : 'Fühler suchen, z. B. X37 oder TW1'
          }
          aria-label={isHerstellerView ? 'Fühlername suchen' : 'Temperaturfühler suchen'}
          autoComplete="off"
          autoCorrect="off"
          enterKeyHint="search"
          className="[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden text-[16px]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Suche leeren"
            className="-mr-2 flex min-h-[44px] min-w-[44px] items-center justify-center text-[var(--text-secondary)] active:opacity-75"
          >
            <span className="material-symbols-rounded text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        )}
      </div>

      {!isHerstellerView && (
        <SelectField
          label="Hersteller"
          value={selectedHersteller}
          options={herstellerOptions}
          onChange={setSelectedHersteller}
        />
      )}

      {/* Ergebnis-Zustand */}
      {filteredHerstellerResults.length === 0 ? (
        <div role="status" className="flex flex-col items-center gap-3 py-12 text-center">
          <span
            className="material-symbols-rounded text-[36px] text-[var(--text-tertiary)]"
            aria-hidden="true"
          >
            search_off
          </span>
          <p className="text-[16px] font-medium text-[var(--text-primary)]">
            {isHerstellerView
              ? 'Kein Fühler gefunden. Fühlername, Kürzel oder Klemme eingeben.'
              : 'Kein Fühler gefunden. Hersteller, Kürzel oder Klemme eingeben.'}
          </p>
          {(query || (!isHerstellerView && selectedHersteller !== 'all')) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedHersteller(initialHersteller);
              }}
              className="min-h-[44px] rounded-[var(--radius-control)] bg-[var(--surface-inner-bg)] px-4 text-[15px] font-medium text-[var(--accent)] transition-transform active:scale-95"
            >
              Filter zurücksetzen
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {!isHerstellerView ? (
            <p className="text-[13px] font-medium text-[var(--text-tertiary)]">
              {filteredMatches} Fühler gefunden
            </p>
          ) : (
            query.trim() && (
              <p className="text-[13px] font-medium text-[var(--text-tertiary)]">
                {filteredMatches} von {gesamtAnzahlHersteller} Fühlern
              </p>
            )
          )}

          {filteredHerstellerResults.map((hRes) => (
            <section
              key={hRes.hersteller.id}
              className="space-y-5"
              aria-labelledby={`heading-${hRes.hersteller.id}`}
            >
              <div className="flex items-center justify-between border-b border-[var(--border-separator)] pb-2">
                <h2
                  id={`heading-${hRes.hersteller.id}`}
                  className="text-[20px] font-bold tracking-tight text-[var(--text-primary)]"
                >
                  {hRes.hersteller.name}
                </h2>
                <span className="text-[13px] font-medium text-[var(--text-secondary)]">
                  {hRes.totalCount} Fühler
                </span>
              </div>

              <div className="space-y-6">
                {hRes.reglerList.map((rRes) => (
                  <div key={rRes.regler.id} className="group">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[18px] font-bold tracking-tight text-[var(--text-primary)]">
                          {rRes.regler.name}
                        </h3>
                        {!rRes.regler.aktuell && (
                          <span className="status-pill rounded-full border border-[var(--border-separator)] bg-[var(--surface-inner-bg)] px-2 py-0.5 text-[12px] font-semibold text-[var(--text-secondary)]">
                            Bestand / Altgerät
                          </span>
                        )}
                      </div>
                      <span className="text-[15px] text-[var(--text-secondary)]">
                        {rRes.regler.art}
                      </span>
                    </div>

                    {rRes.regler.varianten.length > 0 && (
                      <ul className="m-0 mt-3 list-none space-y-1.5 p-0" aria-label="Modelle">
                        {rRes.regler.varianten.map((v) => {
                          const [modell, zusatz] = splitName(v);
                          return (
                            <li key={v} className="flex flex-wrap gap-x-3 text-[15px]">
                              <span className="font-mono text-[14px] font-semibold leading-[1.55] text-[var(--text-primary)]">
                                {modell}
                              </span>
                              {zusatz && (
                                <span className="min-w-0 text-[var(--text-secondary)]">
                                  {zusatz}
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    {rRes.regler.hinweis && (
                      <div className="mt-3.5">
                        <Hinweis icon="info" titel="Hinweis">
                          {rRes.regler.hinweis}
                        </Hinweis>
                      </div>
                    )}

                    <div className="mt-4 border-t border-[var(--border-separator)] md:grid md:grid-cols-2 md:items-start md:gap-3 md:border-t-0">
                      {rRes.items.map((item, idx) => {
                        const itemKey = `${rRes.regler.id}-${item.fuehler.kuerzel}-${item.fuehler.klemme}-${idx}`;
                        return (
                          <SensorRow
                            key={itemKey}
                            itemKey={itemKey}
                            item={item}
                            isOpen={Boolean(openItems[itemKey])}
                            onToggle={toggleItem}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export function FuehlerFroelingCalculator() {
  return (
    <FuehlerSearchCalculator
      initialHersteller="froeling"
      title="Fröling Temperaturfühler"
      subtitle="Lambdatronic 3200 & 5000 – Kesselfühler, Puffer & Raumgeräte"
    />
  );
}

export function FuehlerBroetjeCalculator() {
  return (
    <FuehlerSearchCalculator
      initialHersteller="broetje"
      title="Brötje Temperaturfühler"
      subtitle="ISR-Plus, WGB EVO & BLW NEO – QAC 34, NTC & PT1000"
    />
  );
}

export function FuehlerLambdaCalculator() {
  return (
    <FuehlerSearchCalculator
      initialHersteller="lambda"
      title="Lambda Temperaturfühler"
      subtitle="EU-08L & EU-L – Klemmen X1–X37, PT1000 & Steuerung"
    />
  );
}

export function FuehlerBoschCalculator() {
  return (
    <FuehlerSearchCalculator
      initialHersteller="bosch"
      title="Bosch Temperaturfühler"
      subtitle="Junkers & Buderus (CW 400, CS 7000i) – NTC 10k, NTC 12k & Zubehör"
    />
  );
}
