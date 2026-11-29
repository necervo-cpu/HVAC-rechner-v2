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
import {
  BUILDING_STANDARDS,
  calculateHeatingLoad,
  type BuildingStandard,
  type HeatingLoadResult,
} from '../calc/heatingLoad';
import { formatDe } from '../lib/format';
import { parseDecimalInput } from '../lib/numberFormat';

const STANDARD_CHIPS = (Object.keys(BUILDING_STANDARDS) as BuildingStandard[]).map((s) => ({
  value: s,
  label: `${BUILDING_STANDARDS[s].short} ${BUILDING_STANDARDS[s].wPerM2} W/m²`,
}));

export function HeatingLoadCalculator() {
  const [areaStr, setAreaStr] = useState('150');
  const [standard, setStandard] = useState<BuildingStandard>('standard');
  const [personsStr, setPersonsStr] = useState('4');
  const [hotWater, setHotWater] = useState<'yes' | 'no'>('yes');

  const { result, error, errors } = useMemo<{
    result: HeatingLoadResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const area = parseDecimalInput(areaStr);
    const persons = parseDecimalInput(personsStr);
    if (area === null || area <= 0) errs.area = 'Gültige Fläche eingeben (> 0 m²)';
    if (hotWater === 'yes' && (persons === null || persons < 0))
      errs.persons = 'Personenzahl eingeben (≥ 0)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateHeatingLoad(area!, standard, persons ?? 0, hotWater === 'yes'),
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
  }, [areaStr, standard, personsStr, hotWater]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      {
        label: 'Empfohlene WP-Leistungsklasse',
        value:
          result.recommendedKw === null ? '> 30' : String(result.recommendedKw).replace('.', ','),
        unit: 'kW',
      },
      { label: 'Gebäude-Heizlast', value: formatDe(result.baseKw, 2), unit: 'kW' },
      { label: 'Warmwasser-Zuschlag', value: formatDe(result.hotWaterKw, 2), unit: 'kW' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="home"
        color="var(--cat-hydraulik)"
        title="Heizlast-Überschlag"
        subtitle="Überschlag über spezifische Heizlast, ersetzt keine Heizlastberechnung nach DIN EN 12831."
      />

      {result ? (
        <ResultCard
          primaryLabel="Heizlast"
          primaryValue={formatDe(result.totalKw, 1)}
          primaryUnit="kW"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Heizlast"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <div className="space-y-1">
        <NumberInput
          label="Beheizte Fläche A"
          unit="m²"
          value={areaStr}
          onChange={setAreaStr}
          error={errors.area}
          step={10}
          min={10}
        />
        <RangeSlider
          value={areaStr}
          onChange={setAreaStr}
          min={50}
          max={400}
          step={5}
          unit="m²"
          ariaLabel="Beheizte Fläche in Quadratmeter"
          className="transition-none"
        />
      </div>

      <QuickChips
        title="Gebäudestandard"
        chips={STANDARD_CHIPS}
        current={standard}
        onSelect={setStandard}
      />

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Warmwasser-Zuschlag (0,25 kW je Person)
        </label>
        <SegmentedControl<'yes' | 'no'>
          ariaLabel="Warmwasser-Zuschlag"
          value={hotWater}
          onChange={setHotWater}
          options={[
            { value: 'yes', label: 'Ja' },
            { value: 'no', label: 'Nein' },
          ]}
        />
        {hotWater === 'yes' && (
          <NumberInput
            label="Personen"
            unit="Pers."
            value={personsStr}
            onChange={setPersonsStr}
            error={errors.persons}
            step={1}
            min={1}
          />
        )}
      </section>
    </div>
  );
}
