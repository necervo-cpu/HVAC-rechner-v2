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
import { calculateEnergyCost, type EnergyCostResult, type PowerUnit } from '../calc/energyCost';
import { formatDe, formatDeTrim } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const HOUR_CHIPS = [
  { value: 2, label: '2 h' },
  { value: 8, label: '8 h' },
  { value: 16, label: '16 h' },
  { value: 24, label: '24 h Dauerbetrieb' },
] as const;

const euro = (v: number) => formatDe(v, 2);
const kwh = (v: number) => formatDeTrim(v, 1);

export function EnergyCostCalculator() {
  const {
    presets: { energyCost: p },
  } = useCalcPresets();

  const [unit, setUnit] = useState<PowerUnit>('kW');
  const [powerStr, setPowerStr] = useState('2');
  const [hoursStr, setHoursStr] = useState('5');
  const [daysStr, setDaysStr] = useState(() => presetToInputText(p.defaultDaysPerYear));
  const [priceStr, setPriceStr] = useState(() => presetToInputText(p.defaultPriceCt));

  const { result, error, errors } = useMemo<{
    result: EnergyCostResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const power = parseDecimalInput(powerStr);
    const hours = parseDecimalInput(hoursStr);
    const days = parseDecimalInput(daysStr);
    const price = parseDecimalInput(priceStr);
    if (power === null || power <= 0) errs.power = `Gültige Leistung eingeben (> 0 ${unit})`;
    if (hours === null || hours <= 0 || hours > 24)
      errs.hours = 'Laufzeit zwischen 0 und 24 h eingeben';
    if (days === null || days <= 0 || days > 366) errs.days = 'Tage zwischen 1 und 366 eingeben';
    if (price === null || price < 0) errs.price = 'Gültigen Strompreis eingeben (≥ 0 ct/kWh)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateEnergyCost({
          power: power!,
          powerUnit: unit,
          hoursPerDay: hours!,
          daysPerYear: days!,
          priceCtPerKwh: price!,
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
  }, [unit, powerStr, hoursStr, daysStr, priceStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      {
        label: 'Pro Tag',
        value: `${kwh(result.day.kwh)} kWh · ${euro(result.day.cost)}`,
        unit: '€',
      },
      {
        label: 'Pro Monat (30 d)',
        value: `${kwh(result.month.kwh)} kWh · ${euro(result.month.cost)}`,
        unit: '€',
      },
      { label: 'Pro Jahr', value: `${kwh(result.year.kwh)} kWh`, unit: undefined },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="euro"
        color="var(--cat-elektro)"
        title="Stromkosten & Laufzeit"
        subtitle="Verbrauch und Kosten aus Leistung, Laufzeit und Strompreis."
      />

      {result ? (
        <ResultCard
          primaryLabel="Kosten pro Jahr"
          primaryValue={euro(result.year.cost)}
          primaryUnit="€"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Kosten pro Jahr"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Einheit Leistung
        </label>
        <SegmentedControl<PowerUnit>
          ariaLabel="Einheit Leistung"
          value={unit}
          onChange={(u) => {
            const v = parseDecimalInput(powerStr);
            if (v !== null && u !== unit)
              setPowerStr(presetToInputText(u === 'W' ? v * 1000 : v / 1000));
            setUnit(u);
          }}
          options={[
            { value: 'W', label: 'Watt' },
            { value: 'kW', label: 'Kilowatt' },
          ]}
        />
      </section>

      <NumberInput
        label="Leistungsaufnahme P"
        unit={unit}
        value={powerStr}
        onChange={setPowerStr}
        error={errors.power}
      />

      <div className="space-y-2">
        <div className="space-y-1">
          <NumberInput
            label="Laufzeit pro Tag"
            unit="h"
            value={hoursStr}
            onChange={setHoursStr}
            error={errors.hours}
          />
          <RangeSlider
            value={hoursStr}
            onChange={setHoursStr}
            min={0.5}
            max={24}
            step={0.5}
            unit="h"
            minLabel="0,5 h"
            maxLabel="24 h"
            ariaLabel="Laufzeit in Stunden pro Tag"
            className="transition-none"
          />
        </div>
        <QuickChips
          title="Typische Laufzeit"
          chips={HOUR_CHIPS}
          current={parseDecimalInput(hoursStr)}
          onSelect={(v) => setHoursStr(String(v))}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Tage pro Jahr"
          unit="d"
          value={daysStr}
          onChange={setDaysStr}
          error={errors.days}
        />
        <NumberInput
          label="Strompreis"
          unit="ct/kWh"
          value={priceStr}
          onChange={setPriceStr}
          error={errors.price}
        />
      </div>
    </div>
  );
}
