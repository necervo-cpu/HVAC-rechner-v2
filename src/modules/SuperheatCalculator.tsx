import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  ResultCard,
  SegmentedControl,
  type ResultStatusTone,
} from '../components';
import { GaugeBar } from '../components/charts';
import {
  WARN_ABOVE,
  WARN_BELOW,
  calculateSubcooling,
  calculateSuperheat,
  type BandStatus,
  type TemperatureDiffResult,
} from '../calc/superheatSubcooling';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

type View = 'both' | 'sh' | 'sc';

const TONE: Record<BandStatus, ResultStatusTone> = { ok: 'ok', warn: 'warn', critical: 'error' };
const STATUS_LABEL: Record<BandStatus, string> = {
  ok: 'Optimal',
  warn: 'Grenzbereich',
  critical: 'Kritisch',
};
const NOTE_CLASS: Record<BandStatus, string> = {
  ok: 'border-[var(--system-green-border)] bg-[var(--system-green-tint)]',
  warn: 'border-[var(--system-yellow-border)] bg-[var(--system-yellow-tint)]',
  critical: 'border-[var(--system-red-border)] bg-[var(--system-red-tint)]',
};

interface DiffState {
  result: TemperatureDiffResult | null;
  error: string | null;
}

function Diagnosis({ result }: { result: TemperatureDiffResult }) {
  return (
    <aside
      role={result.status === 'critical' ? 'alert' : 'note'}
      className={`rounded-[var(--radius-control)] border px-3.5 py-3 ${NOTE_CLASS[result.status]}`}
    >
      <p className="text-[14px] text-[var(--text-primary)]">{result.diagnosis}</p>
    </aside>
  );
}

export function SuperheatCalculator() {
  const {
    presets: { superheatSubcooling: p },
  } = useCalcPresets();

  const [view, setView] = useState<View>('both');
  const [suctionStr, setSuctionStr] = useState('10');
  const [t0Str, setT0Str] = useState('3');
  const [liquidStr, setLiquidStr] = useState('36');
  const [tcStr, setTcStr] = useState('42');

  const sh = useMemo<DiffState>(() => {
    const a = parseDecimalInput(suctionStr);
    const b = parseDecimalInput(t0Str);
    if (a === null || b === null) return { result: null, error: null };
    try {
      return {
        result: calculateSuperheat(a, b, {
          okMin: p.shMinOk,
          okMax: Math.max(p.shMaxOk, p.shMinOk + 0.5),
        }),
        error: null,
      };
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : 'Berechnungsfehler' };
    }
  }, [suctionStr, t0Str, p.shMinOk, p.shMaxOk]);

  const sc = useMemo<DiffState>(() => {
    const a = parseDecimalInput(tcStr);
    const b = parseDecimalInput(liquidStr);
    if (a === null || b === null) return { result: null, error: null };
    try {
      return {
        result: calculateSubcooling(a, b, {
          okMin: p.scMinOk,
          okMax: Math.max(p.scMaxOk, p.scMinOk + 0.5),
        }),
        error: null,
      };
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : 'Berechnungsfehler' };
    }
  }, [tcStr, liquidStr, p.scMinOk, p.scMaxOk]);

  const showSh = view !== 'sc';
  const showSc = view !== 'sh';

  const card = (
    key: string,
    label: string,
    symbol: string,
    state: DiffState,
    band: string,
    items: { label: string; value: string }[],
    limits: { okMin: number; okMax: number }
  ) => (
    <div key={key} className="space-y-3">
      {state.result ? (
        <ResultCard
          primaryLabel={`${label} ${symbol}`}
          primaryValue={formatDe(state.result.deltaK, 1)}
          primaryUnit="K"
          status={{ label: STATUS_LABEL[state.result.status], tone: TONE[state.result.status] }}
          items={[...items, { label: 'Optimalbereich', value: band }]}
        />
      ) : (
        <ResultCard
          primaryLabel={`${label} ${symbol}`}
          primaryValue="—"
          emptyText={state.error ?? 'Bitte beide Temperaturen eingeben.'}
        />
      )}
      {state.result && (
        <GaugeBar
          label={`${label} ${symbol}`}
          unit="K"
          value={state.result.deltaK}
          min={0}
          max={limits.okMax + WARN_ABOVE + 8}
          zones={[
            { to: Math.max(0, limits.okMin - WARN_BELOW), tone: 'critical' },
            { to: limits.okMin, tone: 'warn' },
            { to: limits.okMax, tone: 'ok' },
            { to: limits.okMax + WARN_ABOVE, tone: 'warn' },
            { to: limits.okMax + WARN_ABOVE + 8, tone: 'critical' },
          ]}
          formatValue={(v) => formatDe(v, Number.isInteger(v) ? 0 : 1)}
        />
      )}
      {state.result && <Diagnosis result={state.result} />}
    </div>
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="thermostat"
        color="var(--cat-klima)"
        title="Überhitzung & Unterkühlung"
        subtitle="ΔT ÜH = T Saug − t₀, ΔT UK = t꜀ − T Flüssig."
      />

      <div className={`space-y-4 ${showSh && showSc ? 'md:grid md:grid-cols-2 md:gap-4 md:space-y-0' : ''}`}>
        {showSh &&
          card(
            'sh',
            'Überhitzung',
            'ΔT ÜH',
            sh,
            `${formatDe(p.shMinOk, 1)} – ${formatDe(p.shMaxOk, 1)} K`,
            [
              { label: 'Saugleitung T Saug', value: `${suctionStr || '—'} °C` },
              { label: 'Verdampfung t₀', value: `${t0Str || '—'} °C` },
            ],
            { okMin: p.shMinOk, okMax: Math.max(p.shMaxOk, p.shMinOk + 0.5) }
          )}
        {showSc &&
          card(
            'sc',
            'Unterkühlung',
            'ΔT UK',
            sc,
            `${formatDe(p.scMinOk, 1)} – ${formatDe(p.scMaxOk, 1)} K`,
            [
              { label: 'Verflüssigung t꜀', value: `${tcStr || '—'} °C` },
              { label: 'Flüssigkeitsleitung T Fl', value: `${liquidStr || '—'} °C` },
            ],
            { okMin: p.scMinOk, okMax: Math.max(p.scMaxOk, p.scMinOk + 0.5) }
          )}
      </div>

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Anzeige</label>
        <SegmentedControl<View>
          ariaLabel="Anzeige"
          value={view}
          onChange={setView}
          options={[
            { value: 'both', label: 'Beides' },
            { value: 'sh', label: 'Überhitzung' },
            { value: 'sc', label: 'Unterkühlung' },
          ]}
        />
      </section>

      {showSh && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NumberInput
            label="Saugleitung T Saug"
            unit="°C"
            value={suctionStr}
            onChange={setSuctionStr}
            allowNegative
            step={0.5}
          />
          <NumberInput
            label="Verdampfung t₀"
            unit="°C"
            value={t0Str}
            onChange={setT0Str}
            allowNegative
            step={0.5}
          />
        </div>
      )}
      {showSc && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NumberInput
            label="Flüssigkeitsltg. T Fl"
            unit="°C"
            value={liquidStr}
            onChange={setLiquidStr}
            allowNegative
            step={0.5}
          />
          <NumberInput
            label="Verflüssigung t꜀"
            unit="°C"
            value={tcStr}
            onChange={setTcStr}
            allowNegative
            step={0.5}
          />
        </div>
      )}
    </div>
  );
}
