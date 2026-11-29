import { useMemo, useState } from 'react';
import { ModuleHeader, NumberInput, ResultCard, type ResultSecondaryItem } from '../components';
import { calculateCondensate, type CondensateResult } from '../calc/condensateCalc';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

export function CondensateCalcCalculator() {
  const [flowStr, setFlowStr] = useState('1000');
  const [t1Str, setT1Str] = useState('28');
  const [rh1Str, setRh1Str] = useState('60');
  const [t2Str, setT2Str] = useState('14');
  const [rh2Str, setRh2Str] = useState('95');

  const { result, error, errors } = useMemo<{
    result: CondensateResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const flow = parseDecimalInput(flowStr);
    const t1 = parseDecimalInput(t1Str);
    const rh1 = parseDecimalInput(rh1Str);
    const t2 = parseDecimalInput(t2Str);
    const rh2 = parseDecimalInput(rh2Str);
    if (flow === null || flow <= 0) errs.flow = 'Gültigen Volumenstrom eingeben (> 0 m³/h)';
    if (t1 === null) errs.t1 = 'Temperatur eingeben';
    if (t2 === null) errs.t2 = 'Temperatur eingeben';
    if (rh1 === null || rh1 <= 0 || rh1 > 100) errs.rh1 = 'Feuchte zwischen 1 und 100 % eingeben';
    if (rh2 === null || rh2 <= 0 || rh2 > 100) errs.rh2 = 'Feuchte zwischen 1 und 100 % eingeben';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateCondensate({
          flowM3h: flow!,
          inletTempC: t1!,
          inletRh: rh1!,
          outletTempC: t2!,
          outletRh: rh2!,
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
  }, [flowStr, t1Str, rh1Str, t2Str, rh2Str]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Kondensat pro Tag', value: formatDe(result.litersPerDay, 1), unit: 'l' },
      { label: 'Wassergehalt Eintritt x₁', value: formatDe(result.x1, 2), unit: 'g/kg' },
      { label: 'Wassergehalt Austritt x₂', value: formatDe(result.x2, 2), unit: 'g/kg' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="water"
        color="var(--cat-klima)"
        title="Kondensat-Anfall"
        subtitle="Entfeuchtung am Kühlregister, Feuchte nach Magnus, Luft 1,2 kg/m³."
      />

      {result ? (
        <ResultCard
          primaryLabel="Kondensatmenge"
          primaryValue={formatDe(result.litersPerHour, 2)}
          primaryUnit="l/h"
          status={result.litersPerHour === 0 ? { label: 'Kein Kondensat', tone: 'ok' } : undefined}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Kondensatmenge"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <NumberInput
        label="Luftvolumenstrom V̇"
        unit="m³/h"
        value={flowStr}
        onChange={setFlowStr}
        error={errors.flow}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Eintritt T₁"
          unit="°C"
          value={t1Str}
          onChange={setT1Str}
          allowNegative
          error={errors.t1}
        />
        <NumberInput
          label="Eintritt rF₁"
          unit="%"
          value={rh1Str}
          onChange={setRh1Str}
          error={errors.rh1}
        />
        <NumberInput
          label="Austritt T₂"
          unit="°C"
          value={t2Str}
          onChange={setT2Str}
          allowNegative
          error={errors.t2}
        />
        <NumberInput
          label="Austritt rF₂"
          unit="%"
          value={rh2Str}
          onChange={setRh2Str}
          error={errors.rh2}
        />
      </div>
    </div>
  );
}
