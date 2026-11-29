import { useMemo, useState } from 'react';
import {
  CompareBar,
  ModuleHeader,
  NumberInput,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import { calculateDin1946, type InsulationLevel } from '../calc/din1946Flow';
import { formatDe, formatDeTrim } from '../lib/format';
import { parseField, runCalc } from '../lib/fieldParse';

export function Din1946FlowCalculator() {
  const [areaStr, setAreaStr] = useState('100');
  const [insulation, setInsulation] = useState<InsulationLevel>('high');

  const { result, error, errors } = useMemo(() => {
    const f = {
      a: parseField(areaStr, { ge: 30, le: 300 }, 'Nutzfläche zwischen 30 und 300 m² eingeben'),
    };
    return runCalc(f, () => calculateDin1946(f.a.value!, insulation));
  }, [areaStr, insulation]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? result.stages.map((s) => ({
            label: `${s.label} (${formatDeTrim(s.factor, 1)} ×)`,
            value: formatDe(s.flowM3h, 0),
            unit: 'm³/h',
          }))
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="home_work"
        color="var(--cat-lueftung)"
        title="DIN 1946-6 Wohnungs-Lüftungsstufen"
        subtitle="Nennlüftung und Lüftungsstufen aus der Nutzfläche der Wohnung."
      />

      {result ? (
        <ResultCard
          primaryLabel="Nennlüftung"
          primaryValue={formatDe(result.nominalM3h, 0)}
          primaryUnit="m³/h"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Nennlüftung"
          primaryValue="—"
          emptyText={error ?? 'Bitte eine gültige Nutzfläche eingeben.'}
        />
      )}

      {result && (
        <CompareBar
          ariaLabel="Volumenströme der vier Lüftungsstufen"
          items={result.stages.map((s) => ({
            label: s.label,
            value: s.flowM3h,
            display: `${formatDe(s.flowM3h, 0)} m³/h`,
            color: s.id === 'nominal' ? 'var(--accent)' : 'var(--text-tertiary)',
          }))}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Wärmeschutz (für Feuchteschutz)
        </label>
        <SegmentedControl<InsulationLevel>
          ariaLabel="Wärmeschutz"
          value={insulation}
          onChange={setInsulation}
          options={[
            { value: 'high', label: 'Hoch / Neubau (0,3×)' },
            { value: 'low', label: 'Gering / Altbau (0,4×)' },
          ]}
        />
      </section>

      <div className="space-y-2">
        <NumberInput
          label="Nutzfläche A NE"
          unit="m²"
          value={areaStr}
          onChange={setAreaStr}
          error={errors.a}
        />
        <RangeSlider
          value={areaStr}
          onChange={setAreaStr}
          min={30}
          max={300}
          step={5}
          unit="m²"
          minLabel="30 m²"
          maxLabel="300 m²"
          ariaLabel="Nutzfläche in Quadratmetern"
          className="transition-none"
        />
      </div>
      <p className="text-[12px] text-[var(--text-tertiary)]">
        Näherungsformel V̇ NL = −0,001 · A² + 1,15 · A + 20. Für den Lüftungsnachweis die Stützpunkte
        der Norm verwenden.
      </p>
    </div>
  );
}
