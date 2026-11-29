import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import {
  FROST_TARGETS_C,
  GLYCOL_LABELS,
  calculateGlycolMix,
  type GlycolMixResult,
  type GlycolType,
} from '../calc/glycolMix';
import { formatDe, formatDeTrim } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const FROST_CHIPS = FROST_TARGETS_C.map((t) => ({ value: t, label: `${t} °C`.replace('-', '−') }));

export function GlycolMixCalculator() {
  const [volStr, setVolStr] = useState('100');
  const [type, setType] = useState<GlycolType>('ethylene');
  const [frost, setFrost] = useState<number>(-20);

  const { result, error, fieldError } = useMemo<{
    result: GlycolMixResult | null;
    error: string | null;
    fieldError: string | undefined;
  }>(() => {
    const v = parseDecimalInput(volStr);
    if (v === null || v <= 0)
      return { result: null, error: null, fieldError: 'Gültigen Anlageninhalt eingeben (> 0 l)' };
    try {
      return { result: calculateGlycolMix(v, type, frost), error: null, fieldError: undefined };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        fieldError: undefined,
      };
    }
  }, [volStr, type, frost]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Wasser', value: formatDe(result.waterL, 1), unit: 'l' },
      {
        label: 'Volumenanteil Glykol',
        value: formatDeTrim(result.volumePercent, 1),
        unit: 'Vol.-%',
      },
      {
        label: 'Spez. Wärmekapazität cp (ca. 20 °C)',
        value: formatDe(result.cpKjPerKgK, 2),
        unit: 'kJ/(kg·K)',
      },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="ac_unit"
        color="var(--cat-hydraulik)"
        title="Glykol-Frostschutz-Mischer"
        subtitle="Mischung aus Konzentrat und Wasser, Richtwerte. Herstellerdatenblatt maßgeblich."
      />

      {result ? (
        <ResultCard
          primaryLabel="Glykol-Konzentrat"
          primaryValue={formatDe(result.glycolL, 1)}
          primaryUnit="l"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Glykol-Konzentrat"
          primaryValue="—"
          emptyText={error ?? 'Bitte einen gültigen Anlageninhalt eingeben.'}
        />
      )}

      <NumberInput
        label="Anlageninhalt V"
        unit="l"
        value={volStr}
        onChange={setVolStr}
        error={fieldError}
      />

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Medium</label>
        <SegmentedControl<GlycolType>
          ariaLabel="Medium"
          value={type}
          onChange={setType}
          options={(Object.keys(GLYCOL_LABELS) as GlycolType[]).map((g) => ({
            value: g,
            label: GLYCOL_LABELS[g],
          }))}
        />
      </section>

      <QuickChips title="Frostschutz bis" chips={FROST_CHIPS} current={frost} onSelect={setFrost} />
    </div>
  );
}
