import { useMemo, useState } from 'react';
import {
  GaugeBar,
  ModuleHeader,
  NumberInput,
  QuickChips,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import { calculateActuatorPosition, type ActuatorDirection } from '../calc/actuatorPosition';
import { formatDe } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';

const RUNTIME_CHIPS = [30, 60, 120, 150].map((v) => ({ value: v, label: `${v} s` }));
const DIRECTION_OPTIONS = [
  { value: 'open' as const, label: 'AUF' },
  { value: 'close' as const, label: 'ZU' },
];

const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${formatDe(Math.abs(v), 1)}`;

export function ActuatorPositionCalculator() {
  const [runtimeStr, setRuntimeStr] = useState('120');
  const [startStr, setStartStr] = useState('20');
  const [impulseStr, setImpulseStr] = useState('30');
  const [direction, setDirection] = useState<ActuatorDirection>('open');

  const { result, error, errors } = useMemo(() => {
    const f = {
      runtime: parseField(runtimeStr, { gt: 0 }, 'Gültige Gesamtlaufzeit eingeben (> 0 s)'),
      start: parseField(
        startStr,
        { ge: 0, le: 100 },
        'Startposition zwischen 0 und 100 % eingeben'
      ),
      impulse: parseField(impulseStr, { ge: 0 }, 'Impulsdauer eingeben (≥ 0 s)'),
    };
    return runCalc(f, () =>
      calculateActuatorPosition(f.runtime.value!, f.start.value!, f.impulse.value!, direction)
    );
  }, [runtimeStr, startStr, impulseStr, direction]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'Wegänderung', value: signed(result.deltaPercent), unit: '%' },
            ...(result.limited
              ? [
                  {
                    label: 'Gewünschte Wegänderung',
                    value: signed(result.requestedDeltaPercent),
                    unit: '%',
                  },
                ]
              : []),
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="sync"
        color="var(--cat-msr)"
        title="3-Punkt-Stellventil & Laufzeit"
        subtitle="Neue Ventilstellung nach einem Auf- oder Zu-Impuls."
      />

      {result ? (
        <ResultCard
          primaryLabel="Neue Ventilstellung"
          primaryValue={formatDe(result.positionPercent, 1)}
          primaryUnit="%"
          status={result.limited ? { label: 'Endlage erreicht', tone: 'warn' } : undefined}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Neue Ventilstellung"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && (
        <GaugeBar
          label="Ventilöffnung"
          value={result.positionPercent}
          min={0}
          max={100}
          unit="%"
          zones={[{ to: 100, tone: 'ok' }]}
          labels={[0, 25, 50, 75, 100]}
          formatValue={(v) => formatDe(v, 0)}
        />
      )}

      <div className="space-y-2">
        <NumberInput
          label="Gesamtlaufzeit t ges"
          unit="s"
          value={runtimeStr}
          onChange={setRuntimeStr}
          error={errors.runtime}
        />
        <QuickChips
          title="Typische Laufzeit"
          chips={RUNTIME_CHIPS}
          current={parseDecimalInput(runtimeStr)}
          onSelect={(v) => setRuntimeStr(String(v))}
        />
      </div>

      <div className="space-y-2">
        <NumberInput
          label="Startposition"
          unit="%"
          value={startStr}
          onChange={setStartStr}
          error={errors.start}
        />
        <RangeSlider
          value={startStr}
          onChange={setStartStr}
          min={0}
          max={100}
          step={1}
          unit="%"
          minLabel="0 %"
          maxLabel="100 %"
          ariaLabel="Startposition in Prozent"
          className="transition-none"
        />
      </div>

      <NumberInput
        label="Impulsdauer t imp"
        unit="s"
        value={impulseStr}
        onChange={setImpulseStr}
        error={errors.impulse}
      />

      <div className="space-y-2">
        <span className="block text-[13px] font-medium text-[var(--text-secondary)]">Richtung</span>
        <SegmentedControl
          ariaLabel="Richtung"
          options={DIRECTION_OPTIONS}
          value={direction}
          onChange={setDirection}
        />
      </div>
    </div>
  );
}
