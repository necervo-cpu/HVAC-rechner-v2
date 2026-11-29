import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import {
  CABLE_TYPES,
  CONDUITS,
  calculateConduitFill,
  type ConduitFillResult,
  type FillStatus,
} from '../calc/conduitFill';
import { GaugeBar } from '../components/charts';
import { formatDe, formatDeTrim } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

type Kind = 'conduit' | 'channel';
const TONE: Record<FillStatus, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };
const LABEL: Record<FillStatus, string> = {
  ok: 'Locker belegt',
  warn: 'Dicht belegt',
  critical: 'Überfüllt',
};
const CONDUIT_CHIPS = CONDUITS.map((c) => ({ value: c.id, label: `${c.id} (${c.innerMm} mm)` }));

export function ConduitFillCalculator() {
  const [kind, setKind] = useState<Kind>('conduit');
  const [conduitId, setConduitId] = useState<string>('M25');
  const [widthStr, setWidthStr] = useState('60');
  const [heightStr, setHeightStr] = useState('40');
  const [counts, setCounts] = useState<Record<string, number>>({ nym3x15: 2 });

  const setCount = (id: string, delta: number) =>
    setCounts((prev) => ({ ...prev, [id]: Math.max(0, Math.min(99, (prev[id] ?? 0) + delta)) }));

  const { result, error, errors } = useMemo<{
    result: ConduitFillResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const w = parseDecimalInput(widthStr);
    const h = parseDecimalInput(heightStr);
    if (kind === 'channel') {
      if (w === null || w <= 0) errs.w = 'Gültige Breite eingeben (> 0 mm)';
      if (h === null || h <= 0) errs.h = 'Gültige Höhe eingeben (> 0 mm)';
    }
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      const inner = CONDUITS.find((c) => c.id === conduitId)!.innerMm;
      const cables = CABLE_TYPES.map((c) => ({
        diameterMm: c.diameterMm,
        count: counts[c.id] ?? 0,
      }));
      return {
        result: calculateConduitFill(
          kind === 'conduit'
            ? { kind: 'conduit', innerMm: inner }
            : { kind: 'channel', widthMm: w!, heightMm: h! },
          cables
        ),
        error: null,
        errors: {},
      };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [kind, conduitId, widthStr, heightStr, counts]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Querschnitt Leitungen', value: formatDeTrim(result.cableAreaMm2, 0), unit: 'mm²' },
      {
        label: kind === 'conduit' ? 'Querschnitt Rohr' : 'Querschnitt Kanal',
        value: formatDeTrim(result.containerAreaMm2, 0),
        unit: 'mm²',
      },
      { label: 'Anzahl Leitungen', value: String(result.cableCount) },
    ];
  }, [result, kind]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="view_in_ar"
        color="var(--cat-elektro)"
        title="Leerrohr- & Kanal-Füllgrad"
        subtitle="Füllgrad = Summe Leitungsquerschnitte / Rohr- bzw. Kanalquerschnitt."
      />

      {result ? (
        <ResultCard
          primaryLabel="Füllgrad"
          primaryValue={formatDe(result.fillPercent, 1)}
          primaryUnit="%"
          status={{
            label: result.exceedsDimension ? 'Passt nicht (Ø zu groß)' : LABEL[result.status],
            tone: TONE[result.status],
          }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Füllgrad"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result?.exceedsDimension && (
        <aside
          role="alert"
          className="flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--system-red-border)] bg-[var(--system-red-tint)] px-3.5 py-3"
        >
          <span
            className="material-symbols-rounded mt-0.5 text-[20px] text-[var(--system-red)]"
            aria-hidden="true"
          >
            warning
          </span>
          <p className="text-[14px] text-[var(--text-primary)]">
            Mindestens eine gewählte Leitung ist dicker als das kleinste lichte Innenmaß von Rohr
            bzw. Kanal und passt mechanisch nicht hinein.
          </p>
        </aside>
      )}

      {result && (
        <GaugeBar
          label="Füllgrad"
          unit="%"
          value={result.fillPercent}
          min={0}
          max={100}
          zones={[
            { to: 40, tone: 'ok' },
            { to: 60, tone: 'warn' },
            { to: 100, tone: 'critical' },
          ]}
          formatValue={(v) => formatDe(v, Number.isInteger(v) ? 0 : 1)}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Verlegeart</label>
        <SegmentedControl<Kind>
          ariaLabel="Verlegeart"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'conduit', label: 'Leerrohr' },
            { value: 'channel', label: 'Kabelkanal' },
          ]}
        />
      </section>

      {kind === 'conduit' ? (
        <QuickChips
          title="Leerrohr (Innendurchmesser)"
          chips={CONDUIT_CHIPS}
          current={conduitId}
          onSelect={setConduitId}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NumberInput
            label="Breite B"
            unit="mm"
            value={widthStr}
            onChange={setWidthStr}
            error={errors.w}
          />
          <NumberInput
            label="Höhe H"
            unit="mm"
            value={heightStr}
            onChange={setHeightStr}
            error={errors.h}
          />
        </div>
      )}

      <section className="space-y-2">
        <h2 className="text-[13px] font-medium text-[var(--text-secondary)]">Leitungen (Anzahl)</h2>
        <div className="rounded-[var(--radius-card)] border border-[var(--border-separator)] bg-[var(--bg-elevated)] px-4">
          {CABLE_TYPES.map((c) => {
            const count = counts[c.id] ?? 0;
            return (
              <div
                key={c.id}
                className="flex min-h-[56px] items-center justify-between gap-3 border-b border-[var(--border-separator)] py-1 last:border-b-0"
              >
                <div className="min-w-0">
                  <p className="text-[15px] text-[var(--text-primary)]">{c.label}</p>
                  <p className="text-[12px] whitespace-nowrap tabular-nums text-[var(--text-tertiary)]">
                    Ø {formatDeTrim(c.diameterMm, 1)} mm
                  </p>
                </div>
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => setCount(c.id, -1)}
                    disabled={count === 0}
                    aria-label={`${c.label}: eine weniger`}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[var(--accent)] transition-transform active:scale-95 disabled:opacity-30"
                  >
                    <span className="material-symbols-rounded" aria-hidden="true">
                      remove
                    </span>
                  </button>
                  <span className="w-8 text-center whitespace-nowrap tabular-nums text-[17px] font-medium text-[var(--text-primary)]">
                    {count}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCount(c.id, 1)}
                    aria-label={`${c.label}: eine mehr`}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[var(--accent)] transition-transform active:scale-95"
                  >
                    <span className="material-symbols-rounded" aria-hidden="true">
                      add
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
