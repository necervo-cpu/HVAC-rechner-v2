import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import { MAX_UNITS, calculateEnwg14a } from '../calc/enwg14a';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const UNIT_CHIPS = [1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: String(n) }));

export function Enwg14aCalculator() {
  const [units, setUnits] = useState(1);
  const [wpStr, setWpStr] = useState('');

  const { result, error, wpError } = useMemo(() => {
    const trimmedWp = wpStr.trim();
    let wp: number | undefined;
    if (trimmedWp !== '') {
      const parsedWp = parseDecimalInput(wpStr);
      if (parsedWp === null || parsedWp < 0) {
        return {
          result: null,
          error: null as string | null,
          wpError: 'Gültige Anschlussleistung eingeben (≥ 0 kW)',
        };
      }
      wp = parsedWp;
    }
    try {
      return {
        result: calculateEnwg14a(units, wp),
        error: null as string | null,
        wpError: undefined,
      };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        wpError: undefined,
      };
    }
  }, [units, wpStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Gleichzeitigkeitsfaktor GZF', value: formatDe(result.gzf, 2) },
      {
        label: 'Max. Strom je Phase (400 V, 3~)',
        value: formatDe(result.currentPerPhaseA, 1),
        unit: 'A',
      },
      { label: 'Steuerbare Verbrauchseinrichtungen', value: String(result.units) },
    ];
  }, [result]);

  const step = (d: number) => setUnits((u) => Math.min(MAX_UNITS, Math.max(1, u + d)));

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="electric_bolt"
        color="var(--cat-elektro)"
        title="§ 14a EnWG Dimmen"
        subtitle="Garantierte Mindestleistung bei Netzdimmung."
      />

      {result ? (
        <ResultCard
          primaryLabel="Mindestleistung P min"
          primaryValue={formatDe(result.minPowerKw, 2)}
          primaryUnit="kW"
          items={items}
        />
      ) : (
        <ResultCard primaryLabel="Mindestleistung P min" primaryValue="—" emptyText={error ?? ''} />
      )}

      {result?.largeHeatPump && (
        <aside
          role="note"
          className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--system-yellow-border)] bg-[var(--system-yellow-tint)] px-3.5 py-3"
        >
          <span
            className="material-symbols-rounded mt-0.5 text-[20px] text-[var(--system-yellow)]"
            aria-hidden="true"
          >
            info
          </span>
          <p className="text-[14px] text-[var(--text-primary)]">
            Wärmepumpe über 11 kW: Basiswert nach BNetzA BK6-22-300 mit 0,4 × P WP skaliert. Bei
            Kaskaden oder EMS-Steuerung die Vorgaben des Netzbetreibers prüfen.
          </p>
        </aside>
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Anzahl steuerbarer Verbrauchseinrichtungen
        </label>
        <div className="liquid-surface-inner flex items-center justify-between rounded-[var(--radius-control)] p-1">
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={units <= 1}
            aria-label="Eine weniger"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[11px] text-[var(--accent)] transition-transform active:scale-95 disabled:opacity-40"
          >
            <span className="material-symbols-rounded" aria-hidden="true">
              remove
            </span>
          </button>
          <span className="numeric whitespace-nowrap tabular-nums text-[20px] font-semibold text-[var(--text-primary)]">
            {units}
          </span>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={units >= MAX_UNITS}
            aria-label="Eine mehr"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[11px] text-[var(--accent)] transition-transform active:scale-95 disabled:opacity-40"
          >
            <span className="material-symbols-rounded" aria-hidden="true">
              add
            </span>
          </button>
        </div>
        <QuickChips
          title="Schnellwahl (Wärmepumpe, Wallbox, Speicher, Klima)"
          chips={UNIT_CHIPS}
          current={units}
          onSelect={setUnits}
        />
      </section>

      <NumberInput
        label="WP-Anschlussleistung (optional)"
        unit="kW"
        value={wpStr}
        onChange={setWpStr}
        placeholder="optional"
        error={wpError}
      />
    </div>
  );
}
