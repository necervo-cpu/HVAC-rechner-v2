import { useMemo, useState } from 'react';
import { ModuleHeader, NumberInput, QuickChips, ResultCard, SegmentedControl } from '../components';
import { calculateResistorNetwork, type NetworkMode } from '../calc/resistorNetwork';
import { formatDeSig } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const CHIPS = [
  { value: 120, label: '120 Ω RS485' },
  { value: 1000, label: '1000 Ω' },
  { value: 10000, label: '10000 Ω' },
];

export function ResistorNetworkCalculator() {
  const [mode, setMode] = useState<NetworkMode>('parallel');
  const [values, setValues] = useState<string[]>(['1000', '1000', '', '']);

  const setAt = (i: number, v: string) =>
    setValues((prev) => prev.map((x, k) => (k === i ? v : x)));

  const { result, error, errors } = useMemo<{
    result: number | null;
    error: string | null;
    errors: Record<number, string>;
  }>(() => {
    const parsed = values.map((v) => (v.trim() === '' ? null : parseDecimalInput(v)));
    const errs: Record<number, string> = {};
    parsed.forEach((p, i) => {
      if (values[i].trim() !== '' && (p === null || p <= 0))
        errs[i] = 'Gültigen Widerstand eingeben (> 0 Ω)';
    });
    [0, 1].forEach((i) => {
      if (values[i].trim() === '') errs[i] = 'Wert eingeben';
    });
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: calculateResistorNetwork(mode, parsed), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [values, mode]);

  const usedCount = values.filter((v) => v.trim() !== '').length;

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="linear_scale"
        color="var(--cat-msr)"
        title="Widerstand Reihe & Parallel"
        subtitle="Zwei bis vier Widerstände zu einem Gesamtwert zusammenfassen."
      />

      {result !== null ? (
        <ResultCard
          primaryLabel={
            mode === 'parallel' ? 'Gesamtwiderstand (parallel)' : 'Gesamtwiderstand (Reihe)'
          }
          primaryValue={formatDeSig(result, 6)}
          primaryUnit="Ω"
          items={[{ label: 'Anzahl Widerstände', value: String(usedCount) }]}
        />
      ) : (
        <ResultCard
          primaryLabel="Gesamtwiderstand"
          primaryValue="—"
          emptyText={error ?? 'Bitte mindestens R₁ und R₂ eingeben.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Schaltung</label>
        <SegmentedControl<NetworkMode>
          ariaLabel="Schaltung"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'parallel', label: 'Parallel' },
            { value: 'series', label: 'Reihe' },
          ]}
        />
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {values.map((v, i) => (
          <NumberInput
            key={i}
            label={`R${'₁₂₃₄'[i]}${i >= 2 ? ' (optional)' : ''}`}
            unit="Ω"
            value={v}
            onChange={(raw) => setAt(i, raw)}
            placeholder={i >= 2 ? 'leer' : '0'}
            error={errors[i]}
          />
        ))}
      </div>

      <QuickChips
        title="Typische Werte (setzt R₁ und R₂)"
        chips={CHIPS}
        current={
          parseDecimalInput(values[0]) === parseDecimalInput(values[1])
            ? parseDecimalInput(values[0])
            : null
        }
        onSelect={(v) => setValues((prev) => prev.map((x, i) => (i < 2 ? String(v) : x)))}
      />
    </div>
  );
}
