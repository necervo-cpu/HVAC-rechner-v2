import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  RangeSlider,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import {
  LOAD_LEVELS,
  calculateCoolingLoad,
  type CoolingLoadResult,
  type LoadLevel,
} from '../calc/coolingLoad';
import { formatDe, formatDeTrim } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const LEVEL_HINT: Record<LoadLevel, string> = {
  low: 'Nord, gut gedämmt',
  medium: 'Standard',
  high: 'Dachgeschoss, Süd, große Fenster',
};

export function CoolingLoadCalculator() {
  const {
    presets: { coolingLoad: p },
  } = useCalcPresets();

  const [areaStr, setAreaStr] = useState('30');
  const [heightStr, setHeightStr] = useState(() => presetToInputText(p.defaultHeight));
  const [level, setLevel] = useState<LoadLevel>(p.defaultLoadLevel);
  const [personsStr, setPersonsStr] = useState('2');
  const [equipStr, setEquipStr] = useState('0');

  const { result, error, errors } = useMemo<{
    result: CoolingLoadResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const area = parseDecimalInput(areaStr);
    const height = parseDecimalInput(heightStr);
    const persons = parseDecimalInput(personsStr);
    const equip = parseDecimalInput(equipStr);
    if (area === null || area <= 0) errs.area = 'Gültige Raumfläche eingeben (> 0 m²)';
    if (height === null || height <= 0) errs.height = 'Gültige Raumhöhe eingeben (> 0 m)';
    if (persons === null || persons < 0) errs.persons = 'Personenzahl eingeben (≥ 0)';
    if (equip === null || equip < 0) errs.equip = 'Gerätelast eingeben (≥ 0 W)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateCoolingLoad({
          areaM2: area!,
          heightM: height!,
          level,
          persons: persons!,
          equipmentW: equip!,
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
  }, [areaStr, heightStr, level, personsStr, equipStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      {
        label: 'Empfohlene Geräteklasse',
        value: result.recommendedKw === null ? '> 10,0 kW' : formatDe(result.recommendedKw, 1),
        unit: result.recommendedKw === null ? undefined : 'kW',
      },
      {
        label: 'Kühllast',
        value: Math.round(result.btuPerHour).toLocaleString('de-DE'),
        unit: 'BTU/h',
      },
      { label: 'Raumvolumen', value: formatDeTrim(result.volumeM3, 1), unit: 'm³' },
      { label: 'Raumlast', value: Math.round(result.roomLoadW).toLocaleString('de-DE'), unit: 'W' },
      { label: 'Personen', value: Math.round(result.personsW).toLocaleString('de-DE'), unit: 'W' },
      { label: 'Geräte', value: Math.round(result.equipmentW).toLocaleString('de-DE'), unit: 'W' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="mode_cool"
        color="var(--cat-klima)"
        title="Kühllast-Überschlag"
        subtitle="Überschlag über spezifische Wärmelast je m³, ersetzt keine Kühllastberechnung."
      />

      {result ? (
        <ResultCard
          primaryLabel="Kühllast"
          primaryValue={formatDe(result.totalKw, 2)}
          primaryUnit="kW"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Kühllast"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Wärmelast-Stufe
        </label>
        <SegmentedControl<LoadLevel>
          ariaLabel="Wärmelast-Stufe"
          value={level}
          onChange={setLevel}
          options={(Object.keys(LOAD_LEVELS) as LoadLevel[]).map((l) => ({
            value: l,
            label: `${LOAD_LEVELS[l].wPerM3} W/m³`,
          }))}
        />
        <p className="text-[12px] text-[var(--text-tertiary)]">
          {LOAD_LEVELS[level].label}: {LEVEL_HINT[level]}
        </p>
      </section>

      <div className="space-y-1">
        <NumberInput
          label="Raumfläche A"
          unit="m²"
          value={areaStr}
          onChange={setAreaStr}
          error={errors.area}
        />
        <RangeSlider
          value={areaStr}
          onChange={setAreaStr}
          min={10}
          max={150}
          step={1}
          unit="m²"
          ariaLabel="Raumfläche in Quadratmeter"
          className="transition-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Raumhöhe h"
          unit="m"
          value={heightStr}
          onChange={setHeightStr}
          error={errors.height}
        />
        <NumberInput
          label="Personen"
          unit="à 100 W"
          value={personsStr}
          onChange={setPersonsStr}
          error={errors.persons}
        />
      </div>

      <NumberInput
        label="Zusätzliche Gerätelast"
        unit="W"
        value={equipStr}
        onChange={setEquipStr}
        error={errors.equip}
      />
    </div>
  );
}
