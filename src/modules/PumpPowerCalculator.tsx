import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  ResultCard,
  SegmentedControl,
  type ResultSecondaryItem,
} from '../components';
import {
  MBAR_PER_METER,
  calculatePumpPower,
  type HeadUnit,
  type PumpPowerResult,
} from '../calc/pumpPower';
import { formatDe, formatDeTrim } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';

export function PumpPowerCalculator() {
  const [flowStr, setFlowStr] = useState('2');
  const [headStr, setHeadStr] = useState('4');
  const [unit, setUnit] = useState<HeadUnit>('m');
  const [effStr, setEffStr] = useState('45');
  const [hoursStr, setHoursStr] = useState('4000');
  const [priceStr, setPriceStr] = useState('35');

  const { result, error, errors } = useMemo<{
    result: PumpPowerResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const flow = parseDecimalInput(flowStr);
    const head = parseDecimalInput(headStr);
    const eff = parseDecimalInput(effStr);
    const hours = parseDecimalInput(hoursStr);
    const price = parseDecimalInput(priceStr);
    if (flow === null || flow <= 0) errs.flow = 'Gültigen Förderstrom eingeben (> 0 m³/h)';
    if (head === null || head <= 0) errs.head = 'Gültige Förderhöhe eingeben (> 0)';
    if (eff === null || eff <= 0 || eff > 100)
      errs.eff = 'Wirkungsgrad zwischen 1 und 100 % eingeben';
    if (hours === null || hours <= 0 || hours > 8784)
      errs.hours = 'Laufzeit zwischen 1 und 8784 h eingeben';
    if (price === null || price < 0) errs.price = 'Gültigen Strompreis eingeben (≥ 0 ct/kWh)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculatePumpPower(flow!, head!, unit, eff!, hours!, price!),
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
  }, [flowStr, headStr, unit, effStr, hoursStr, priceStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Hydraulische Leistung P hyd', value: formatDe(result.hydraulicW, 1), unit: 'W' },
      { label: 'Stromverbrauch pro Jahr', value: formatDeTrim(result.annualKwh, 1), unit: 'kWh' },
      { label: 'Stromkosten pro Jahr', value: formatDe(result.annualCost, 2), unit: '€' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="cyclone"
        color="var(--cat-pumpen)"
        title="Pumpenleistung & Strombedarf"
        subtitle="P hyd = V̇ · H · 9,81 / 3,6, P el = P hyd / η."
      />

      {result ? (
        <ResultCard
          primaryLabel="Elektrische Leistung P el"
          primaryValue={formatDe(result.electricW, 1)}
          primaryUnit="W"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Elektrische Leistung P el"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <NumberInput
        label="Förderstrom V̇"
        unit="m³/h"
        value={flowStr}
        onChange={setFlowStr}
        error={errors.flow}
      />

      <div className="space-y-2">
        <SegmentedControl<HeadUnit>
          ariaLabel="Einheit Förderhöhe"
          value={unit}
          onChange={(u) => {
            const v = parseDecimalInput(headStr);
            if (v !== null && u !== unit)
              setHeadStr(presetToInputText(u === 'mbar' ? v * MBAR_PER_METER : v / MBAR_PER_METER));
            setUnit(u);
          }}
          options={[
            { value: 'm', label: 'Meter' },
            { value: 'mbar', label: 'mbar' },
          ]}
        />
        <NumberInput
          label="Förderhöhe H"
          unit={unit}
          value={headStr}
          onChange={setHeadStr}
          error={errors.head}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Gesamtwirkungsgrad η"
          unit="%"
          value={effStr}
          onChange={setEffStr}
          error={errors.eff}
        />
        <NumberInput
          label="Laufzeit"
          unit="h/a"
          value={hoursStr}
          onChange={setHoursStr}
          error={errors.hours}
        />
      </div>
      <NumberInput
        label="Strompreis"
        unit="ct/kWh"
        value={priceStr}
        onChange={setPriceStr}
        error={errors.price}
      />
    </div>
  );
}
