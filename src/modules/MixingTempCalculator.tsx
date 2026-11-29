import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import { calculateMixing, type MixingMode, type MixingResult } from '../calc/mixingTemp';
import { formatDe, formatDeTrim } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

export function MixingTempCalculator() {
  const {
    presets: { mixingTemp: p },
  } = useCalcPresets();

  const [mode, setMode] = useState<MixingMode>('resultTemp');
  const [coldStr, setColdStr] = useState(() => presetToInputText(p.defaultColdTemp));
  const [hotStr, setHotStr] = useState(() => presetToInputText(p.defaultHotTemp));
  const [coldFlowStr, setColdFlowStr] = useState('10');
  const [hotFlowStr, setHotFlowStr] = useState('10');
  const [targetStr, setTargetStr] = useState('38');
  const [totalStr, setTotalStr] = useState('12');

  const { result, error, errors } = useMemo<{
    result: MixingResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const cold = parseDecimalInput(coldStr);
    const hot = parseDecimalInput(hotStr);
    if (cold === null) errs.cold = 'Temperatur eingeben';
    if (hot === null) errs.hot = 'Temperatur eingeben';
    const cf = parseDecimalInput(coldFlowStr);
    const hf = parseDecimalInput(hotFlowStr);
    const target = parseDecimalInput(targetStr);
    const total = parseDecimalInput(totalStr);
    if (mode === 'resultTemp') {
      if (cf === null || cf < 0) errs.coldFlow = 'Gültigen Volumenstrom eingeben (≥ 0)';
      if (hf === null || hf < 0) errs.hotFlow = 'Gültigen Volumenstrom eingeben (≥ 0)';
    } else {
      if (target === null) errs.target = 'Zieltemperatur eingeben';
      if (total === null || total <= 0) errs.total = 'Gültigen Gesamtvolumenstrom eingeben (> 0)';
    }
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateMixing({
          mode,
          temp1C: cold!,
          temp2C: hot!,
          flow1: cf ?? undefined,
          flow2: hf ?? undefined,
          targetTempC: target ?? undefined,
          totalFlow: total ?? undefined,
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
  }, [mode, coldStr, hotStr, coldFlowStr, hotFlowStr, targetStr, totalStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    if (result.mode === 'resultTemp') {
      return [
        { label: 'Gesamtvolumenstrom', value: formatDeTrim(result.totalFlow, 2), unit: 'l/min' },
      ];
    }
    return [
      { label: 'Anteil Warmwasser', value: formatDe(result.share2Percent, 1), unit: '%' },
      { label: 'Anteil Kaltwasser', value: formatDe(result.share1Percent, 1), unit: '%' },
      { label: 'Warmwasser', value: formatDe(result.flow2, 2), unit: 'l/min' },
      { label: 'Kaltwasser', value: formatDe(result.flow1, 2), unit: 'l/min' },
    ];
  }, [result]);

  const emptyLabel = mode === 'resultTemp' ? 'Mischtemperatur' : 'Anteil Warmwasser';

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="thermostat_auto"
        color="var(--cat-hydraulik)"
        title="Mischwassertemperatur"
        subtitle="T m = (V̇₁ · T₁ + V̇₂ · T₂) / (V̇₁ + V̇₂)"
      />

      {result ? (
        <ResultCard
          primaryLabel={emptyLabel}
          primaryValue={
            mode === 'resultTemp' ? formatDe(result.mixTempC, 1) : formatDe(result.share2Percent, 1)
          }
          primaryUnit={mode === 'resultTemp' ? '°C' : '%'}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel={emptyLabel}
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Berechnungsziel
        </label>
        <SegmentedControl<MixingMode>
          ariaLabel="Berechnungsziel"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'resultTemp', label: 'Mischtemperatur' },
            { value: 'ratio', label: 'Mischverhältnis' },
          ]}
        />
      </section>

      <div className="space-y-1">
        <NumberInput
          label="Kaltwasser T₁"
          unit="°C"
          value={coldStr}
          onChange={setColdStr}
          allowNegative
          error={errors.cold}
        />
        <RangeSlider
          value={coldStr}
          onChange={setColdStr}
          min={5}
          max={90}
          step={1}
          unit="°C"
          ariaLabel="Temperatur Kaltwasser"
          className="transition-none"
        />
      </div>

      <div className="space-y-1">
        <NumberInput
          label="Warmwasser T₂"
          unit="°C"
          value={hotStr}
          onChange={setHotStr}
          allowNegative
          error={errors.hot}
        />
        <RangeSlider
          value={hotStr}
          onChange={setHotStr}
          min={5}
          max={90}
          step={1}
          unit="°C"
          ariaLabel="Temperatur Warmwasser"
          className="transition-none"
        />
      </div>

      {mode === 'resultTemp' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NumberInput
            label="V̇₁ kalt"
            unit="l/min"
            value={coldFlowStr}
            onChange={setColdFlowStr}
            error={errors.coldFlow}
          />
          <NumberInput
            label="V̇₂ warm"
            unit="l/min"
            value={hotFlowStr}
            onChange={setHotFlowStr}
            error={errors.hotFlow}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NumberInput
            label="Zieltemperatur"
            unit="°C"
            value={targetStr}
            onChange={setTargetStr}
            allowNegative
            error={errors.target}
          />
          <NumberInput
            label="Gesamt V̇"
            unit="l/min"
            value={totalStr}
            onChange={setTotalStr}
            error={errors.total}
          />
        </div>
      )}
    </div>
  );
}
