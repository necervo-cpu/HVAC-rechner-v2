import { useMemo, useState } from 'react';
import { ModuleHeader, NumberInput, ResultCard, type ResultSecondaryItem } from '../components';
import { calculateAirMixing, type AirMixingResult } from '../calc/airMixing';
import { formatDe, formatDeTrim } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

export function AirMixingCalculator() {
  const [v1Str, setV1Str] = useState('500');
  const [t1Str, setT1Str] = useState('0');
  const [v2Str, setV2Str] = useState('1500');
  const [t2Str, setT2Str] = useState('20');

  const { result, error, errors } = useMemo<{
    result: AirMixingResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const [v1, t1, v2, t2] = [v1Str, t1Str, v2Str, t2Str].map((v) => parseDecimalInput(v));
    if (v1 === null || v1 < 0) errs.v1 = 'Gültigen Volumenstrom eingeben (≥ 0)';
    if (v2 === null || v2 < 0) errs.v2 = 'Gültigen Volumenstrom eingeben (≥ 0)';
    if (t1 === null) errs.t1 = 'Temperatur eingeben';
    if (t2 === null) errs.t2 = 'Temperatur eingeben';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return { result: calculateAirMixing(v1!, t1!, v2!, t2!), error: null, errors: {} };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Berechnungsfehler',
        errors: {},
      };
    }
  }, [v1Str, t1Str, v2Str, t2Str]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Gesamtvolumenstrom', value: formatDeTrim(result.totalM3h, 1), unit: 'm³/h' },
      {
        label: 'Mischungsverhältnis Strom 1 / 2',
        value: `${formatDeTrim(result.share1Percent, 1)} / ${formatDeTrim(result.share2Percent, 1)}`,
        unit: '%',
      },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="merge"
        color="var(--cat-lueftung)"
        title="Mischluft-Temperatur"
        subtitle="T m = (V̇₁ · T₁ + V̇₂ · T₂) / (V̇₁ + V̇₂)"
      />

      {result ? (
        <ResultCard
          primaryLabel="Mischlufttemperatur T m"
          primaryValue={formatDe(result.mixTempC, 1)}
          primaryUnit="°C"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Mischlufttemperatur T m"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-3">
        <h2 className="text-[13px] font-medium text-[var(--text-secondary)]">
          Luftstrom 1 (z. B. Außenluft)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NumberInput
            label="Volumenstrom V̇₁"
            unit="m³/h"
            value={v1Str}
            onChange={setV1Str}
            error={errors.v1}
          />
          <NumberInput
            label="Temperatur T₁"
            unit="°C"
            value={t1Str}
            onChange={setT1Str}
            allowNegative
            error={errors.t1}
          />
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="text-[13px] font-medium text-[var(--text-secondary)]">
          Luftstrom 2 (z. B. Umluft)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <NumberInput
            label="Volumenstrom V̇₂"
            unit="m³/h"
            value={v2Str}
            onChange={setV2Str}
            error={errors.v2}
          />
          <NumberInput
            label="Temperatur T₂"
            unit="°C"
            value={t2Str}
            onChange={setT2Str}
            allowNegative
            error={errors.t2}
          />
        </div>
      </section>
    </div>
  );
}
