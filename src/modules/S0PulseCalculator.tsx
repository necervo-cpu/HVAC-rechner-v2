import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import { METER_CONSTANTS, calculateS0, type S0Mode, type S0Result } from '../calc/s0Pulse';
import { formatDe, formatDeSig } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const CONSTANT_CHIPS = METER_CONSTANTS.map((c) => ({ value: c, label: `${c} Imp/kWh` }));

export function S0PulseCalculator() {
  const [mode, setMode] = useState<S0Mode>('count');
  const [constStr, setConstStr] = useState('1000');
  const [timeStr, setTimeStr] = useState('36');
  const [pulseStr, setPulseStr] = useState('10');

  const { result, error, errors } = useMemo<{
    result: S0Result | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const c = parseDecimalInput(constStr);
    const t = parseDecimalInput(timeStr);
    const n = parseDecimalInput(pulseStr);
    if (c === null || c <= 0) errs.c = 'Gültige Zählerkonstante eingeben (> 0)';
    if (t === null || t <= 0) errs.t = 'Gültige Zeit eingeben (> 0 s)';
    if (mode === 'count' && (n === null || n <= 0)) errs.n = 'Gültige Impulsanzahl eingeben (> 0)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: calculateS0(mode, c!, t!, n ?? 1), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [mode, constStr, timeStr, pulseStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () => (result ? [{ label: 'Leistung', value: formatDeSig(result.powerW, 5), unit: 'W' }] : []),
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="sensors"
        color="var(--cat-msr)"
        title="S0-Impulszähler-Rechner"
        subtitle="P = 3600 · n / (Imp/kWh · t)"
      />

      {result ? (
        <ResultCard
          primaryLabel="Aktuelle Leistung"
          primaryValue={formatDe(result.powerKw, 3)}
          primaryUnit="kW"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Aktuelle Leistung"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Messung</label>
        <SegmentedControl<S0Mode>
          ariaLabel="Messung"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'interval', label: 'Zeit zwischen 2 Impulsen' },
            { value: 'count', label: 'Impulse zählen' },
          ]}
        />
      </section>

      <div className="space-y-2">
        <NumberInput
          label="Zählerkonstante"
          unit="Imp/kWh"
          value={constStr}
          onChange={setConstStr}
          error={errors.c}
        />
        <QuickChips
          title="Typische Zählerkonstanten"
          chips={CONSTANT_CHIPS}
          current={parseDecimalInput(constStr)}
          onSelect={(v) => setConstStr(String(v))}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label={mode === 'interval' ? 'Zeit zwischen Impulsen' : 'Messzeit'}
          unit="s"
          value={timeStr}
          onChange={setTimeStr}
          error={errors.t}
        />
        {mode === 'count' && (
          <NumberInput
            label="Impulse n"
            unit="Stk."
            value={pulseStr}
            onChange={setPulseStr}
            error={errors.n}
          />
        )}
      </div>
    </div>
  );
}
