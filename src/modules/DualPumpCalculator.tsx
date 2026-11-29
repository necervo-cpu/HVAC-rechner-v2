import { useMemo, useState } from 'react';
import { LineChart, ModuleHeader, NumberInput, ResultCard } from '../components';
import { calculateDualPump, dualPumpCurves } from '../calc/dualPump';
import { formatDe } from '../lib/format';
import { req, safeCalc } from '../lib/safeCalc';

export function DualPumpCalculator() {
  const [h0Str, setH0Str] = useState('6');
  const [qMaxStr, setQMaxStr] = useState('8');
  const [q1Str, setQ1Str] = useState('4');
  const [h1Str, setH1Str] = useState('3');

  const { result, error } = useMemo(
    () =>
      safeCalc(() => {
        const input = {
          h0M: req(h0Str),
          qMaxM3h: req(qMaxStr),
          q1M3h: req(q1Str),
          h1M: req(h1Str),
        };
        const calc = calculateDualPump(input);
        return { calc, curves: dualPumpCurves(input, calc), input };
      }),
    [h0Str, qMaxStr, q1Str, h1Str]
  );
  const r = result?.calc;

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="call_split"
        color="var(--cat-pumpen)"
        title="Doppelpumpe parallel & Reihe"
        subtitle="Betriebspunkte an der Anlagenkennlinie, Pumpenkennlinie H = H₀ · (1 − (Q / Q max)²)."
      />

      {r ? (
        <ResultCard
          primaryLabel="Förderstrom Parallelbetrieb"
          primaryValue={formatDe(r.parallel.flowM3h, 2)}
          primaryUnit="m³/h"
          items={[
            { label: 'Parallel Förderhöhe', value: formatDe(r.parallel.headM, 2), unit: 'm' },
            {
              label: 'Einzelpumpe Förderstrom',
              value: formatDe(r.single.flowM3h, 2),
              unit: 'm³/h',
            },
            { label: 'Einzelpumpe Förderhöhe', value: formatDe(r.single.headM, 2), unit: 'm' },
            { label: 'Reihe Förderstrom', value: formatDe(r.series.flowM3h, 2), unit: 'm³/h' },
            { label: 'Reihe Förderhöhe', value: formatDe(r.series.headM, 2), unit: 'm' },
          ]}
        />
      ) : (
        <ResultCard
          primaryLabel="Förderstrom Parallelbetrieb"
          primaryValue="—"
          emptyText={error ?? ''}
        />
      )}
      {r && (
        <p className="px-1 text-[13px] text-[var(--text-secondary)]">
          Parallel steigt der Förderstrom um{' '}
          {formatDe((r.parallel.flowM3h / r.single.flowM3h - 1) * 100, 0)} %, nicht um 100 %. In
          Reihe steigt vor allem die Förderhöhe.
        </p>
      )}

      {result && r && (
        <LineChart
          ariaLabel="Kennlinien Einzelpumpe, Doppelpumpe parallel und Anlage"
          series={[
            { points: result.curves.parallel, label: 'Doppelpumpe parallel' },
            { points: result.curves.single, dashed: true, label: 'Einzelpumpe' },
            { points: result.curves.system, dashed: true, label: 'Anlage' },
          ]}
          markers={[
            {
              x: r.parallel.flowM3h,
              y: r.parallel.headM,
              label: `${formatDe(r.parallel.flowM3h, 1)} m³/h`,
            },
            {
              x: r.single.flowM3h,
              y: r.single.headM,
              label: `${formatDe(r.single.flowM3h, 1)} m³/h`,
              variant: 'neutral',
            },
          ]}
          xUnit="V̇ in m³/h"
          yUnit="H in m"
          xDomain={[0, 2 * result.input.qMaxM3h]}
          yDomain={[0, 1.05 * result.input.h0M]}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput label="Nullförderhöhe H₀" unit="m" value={h0Str} onChange={setH0Str} />
        <NumberInput
          label="Max. Förderstrom Q max"
          unit="m³/h"
          value={qMaxStr}
          onChange={setQMaxStr}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput label="Anlagenpunkt Q₁" unit="m³/h" value={q1Str} onChange={setQ1Str} />
        <NumberInput label="Anlagenpunkt H₁" unit="m" value={h1Str} onChange={setH1Str} />
      </div>
    </div>
  );
}
