import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import { calculateAirChange, type AirChangeMode, type AirChangeResult } from '../calc/airChange';
import { formatDe, formatDeTrim } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const RATE_CHIPS = [
  { value: 0.5, label: '0,5 Wohnraum' },
  { value: 2, label: '2,0 Büro' },
  { value: 4, label: '4,0 Bad/WC' },
  { value: 6, label: '6,0 Küche' },
  { value: 8, label: '8,0 Technik' },
] as const;

export function AirChangeCalculator() {
  const {
    presets: { airChange: p },
  } = useCalcPresets();

  const [mode, setMode] = useState<AirChangeMode>('flow');
  const [areaStr, setAreaStr] = useState('40');
  const [heightStr, setHeightStr] = useState(() => presetToInputText(p.defaultCeilingHeight));
  const [rateStr, setRateStr] = useState(() => presetToInputText(p.defaultAirChangeRate));
  const [flowStr, setFlowStr] = useState('100');

  const { result, error, errors } = useMemo<{
    result: AirChangeResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const area = parseDecimalInput(areaStr);
    const height = parseDecimalInput(heightStr);
    const val = parseDecimalInput(mode === 'flow' ? rateStr : flowStr);
    if (area === null || area <= 0) errs.area = 'Gültige Raumfläche eingeben (> 0 m²)';
    if (height === null || height <= 0) errs.height = 'Gültige Raumhöhe eingeben (> 0 m)';
    if (val === null || val <= 0) {
      errs.value =
        mode === 'flow'
          ? 'Gültige Luftwechselrate eingeben (> 0)'
          : 'Gültigen Volumenstrom eingeben (> 0 m³/h)';
    }
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateAirChange({
          mode,
          areaM2: area!,
          heightM: height!,
          rate: mode === 'flow' ? val! : undefined,
          flowM3h: mode === 'rate' ? val! : undefined,
        }),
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
  }, [mode, areaStr, heightStr, rateStr, flowStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    const list: ResultSecondaryItem[] = [
      { label: 'Raumvolumen V', value: formatDeTrim(result.volumeM3, 1), unit: 'm³' },
    ];
    if (result.mode === 'flow') {
      list.push({ label: 'Luftwechselrate n', value: formatDeTrim(result.rate, 2), unit: '1/h' });
    } else {
      list.push({ label: 'Volumenstrom V̇', value: formatDeTrim(result.flowM3h, 1), unit: 'm³/h' });
    }
    return list;
  }, [result]);

  const primaryLabel = mode === 'flow' ? 'Volumenstrom V̇' : 'Luftwechselrate n';

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="cyclone"
        color="var(--cat-lueftung)"
        title="Luftwechselrate & Volumenstrom"
        subtitle="V̇ = V Raum · n, mit V Raum = Fläche × Höhe."
      />

      {result ? (
        <ResultCard
          primaryLabel={primaryLabel}
          primaryValue={
            mode === 'flow' ? formatDeTrim(result.flowM3h, 1) : formatDe(result.rate, 2)
          }
          primaryUnit={mode === 'flow' ? 'm³/h' : '1/h'}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel={primaryLabel}
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Berechnungsziel
        </label>
        <SegmentedControl<AirChangeMode>
          ariaLabel="Berechnungsziel"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'flow', label: 'Volumenstrom' },
            { value: 'rate', label: 'Luftwechselrate' },
          ]}
        />
      </section>

      <div className="space-y-1">
        <NumberInput
          label="Raumfläche A"
          unit="m²"
          value={areaStr}
          onChange={setAreaStr}
          step={1}
          min={0}
          error={errors.area}
        />
        <RangeSlider
          value={areaStr}
          onChange={setAreaStr}
          min={5}
          max={250}
          step={1}
          unit="m²"
          ariaLabel="Raumfläche in Quadratmeter"
          className="transition-none"
        />
      </div>

      <NumberInput
        label="Raumhöhe h"
        unit="m"
        value={heightStr}
        onChange={setHeightStr}
        step={0.1}
        min={0}
        error={errors.height}
      />

      {mode === 'flow' ? (
        <div className="space-y-2">
          <div className="space-y-1">
            <NumberInput
              label="Luftwechselrate n"
              unit="1/h"
              value={rateStr}
              onChange={setRateStr}
              step={0.1}
              min={0}
              error={errors.value}
            />
            <RangeSlider
              value={rateStr}
              onChange={setRateStr}
              min={0.2}
              max={15}
              step={0.1}
              unit="1/h"
              minLabel="0,2 1/h"
              maxLabel="15 1/h"
              ariaLabel="Luftwechselrate pro Stunde"
              className="transition-none"
            />
          </div>
          <QuickChips
            title="Typische Luftwechselrate"
            chips={RATE_CHIPS}
            current={parseDecimalInput(rateStr)}
            onSelect={(v) => setRateStr(presetToInputText(v))}
          />
        </div>
      ) : (
        <NumberInput
          label="Volumenstrom V̇"
          unit="m³/h"
          value={flowStr}
          onChange={setFlowStr}
          step={10}
          min={0}
          error={errors.value}
        />
      )}
    </div>
  );
}
