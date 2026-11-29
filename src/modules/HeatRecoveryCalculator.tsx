import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  RangeSlider,
  ResultCard,
  type ResultSecondaryItem,
  type ResultStatusTone,
} from '../components';
import {
  calculateHeatRecovery,
  type HeatRecoveryResult,
  type HeatRecoveryStatus,
} from '../calc/heatRecovery';
import { GaugeBar } from '../components/charts';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const TONE: Record<HeatRecoveryStatus, ResultStatusTone> = {
  ok: 'ok',
  warn: 'warn',
  critical: 'error',
};
const LABEL: Record<HeatRecoveryStatus, string> = {
  ok: 'Sehr gut',
  warn: 'Mittel / prüfen',
  critical: 'Niedrig',
};

export function HeatRecoveryCalculator() {
  const {
    presets: { heatRecovery: p },
  } = useCalcPresets();

  const [outStr, setOutStr] = useState('0');
  const [supplyStr, setSupplyStr] = useState('18');
  const [extractStr, setExtractStr] = useState('21');

  const { result, error, errors } = useMemo<{
    result: HeatRecoveryResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const out = parseDecimalInput(outStr);
    const supply = parseDecimalInput(supplyStr);
    const extract = parseDecimalInput(extractStr);
    if (out === null) errs.out = 'Außenlufttemperatur eingeben';
    if (supply === null) errs.supply = 'Zulufttemperatur eingeben';
    if (extract === null) errs.extract = 'Ablufttemperatur eingeben';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateHeatRecovery({
          outdoorC: out!,
          supplyC: supply!,
          extractC: extract!,
          minOk: p.minEfficiencyOk,
          minWarn: p.minEfficiencyWarn,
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
  }, [outStr, supplyStr, extractStr, p.minEfficiencyOk, p.minEfficiencyWarn]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result?.note) return [];
    return [{ label: 'Hinweis', value: result.note }];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="sync_alt"
        color="var(--cat-lueftung)"
        title="WRG-Wirkungsgrad"
        subtitle="η t = (t ZU − t AU) / (t AB − t AU)"
      />

      {result ? (
        <ResultCard
          primaryLabel="Temperaturänderungsgrad η t"
          primaryValue={formatDe(result.efficiencyPercent, 1)}
          primaryUnit="%"
          status={{ label: LABEL[result.status], tone: TONE[result.status] }}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Temperaturänderungsgrad η t"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Temperaturen eingeben.'}
        />
      )}

      {result && (
        <GaugeBar
          label="Temperaturänderungsgrad η t"
          unit="%"
          value={result.efficiencyPercent}
          min={0}
          max={100}
          zones={[
            { to: Math.min(p.minEfficiencyWarn, p.minEfficiencyOk), tone: 'critical' },
            { to: p.minEfficiencyOk, tone: 'warn' },
            { to: 100, tone: 'ok' },
          ]}
          formatValue={(v) => formatDe(v, 0)}
        />
      )}

      <div className="space-y-1">
        <NumberInput
          label="Außenluft t AU"
          unit="°C"
          value={outStr}
          onChange={setOutStr}
          step={0.5}
          allowNegative
          error={errors.out}
        />
        <RangeSlider
          value={outStr}
          onChange={setOutStr}
          min={-20}
          max={15}
          step={0.5}
          unit="°C"
          minLabel="−20 °C"
          maxLabel="+15 °C"
          ariaLabel="Außenlufttemperatur in Grad Celsius"
          className="transition-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Zuluft t ZU"
          unit="°C"
          value={supplyStr}
          onChange={setSupplyStr}
          step={0.5}
          allowNegative
          error={errors.supply}
        />
        <NumberInput
          label="Abluft t AB"
          unit="°C"
          value={extractStr}
          onChange={setExtractStr}
          step={0.5}
          allowNegative
          error={errors.extract}
        />
      </div>
    </div>
  );
}
