import { useMemo, useState } from 'react';
import {
  ModuleHeader,
  NumberInput,
  QuickChips,
  RangeSlider,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import {
  calculateRefrigerantCharge,
  type RefrigerantChargeResult,
} from '../calc/refrigerantCharge';
import { formatDe, formatDeTrim } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const FREE_CHIPS = [
  { value: 5, label: '5 m' },
  { value: 7.5, label: '7,5 m' },
  { value: 10, label: '10 m' },
  { value: 15, label: '15 m' },
] as const;

const ADD_CHIPS = [
  { value: 15, label: '15 g/m' },
  { value: 20, label: '20 g/m' },
  { value: 30, label: '30 g/m' },
  { value: 40, label: '40 g/m' },
] as const;

export function RefrigerantChargeCalculator() {
  const {
    presets: { refrigerantCharge: p },
  } = useCalcPresets();

  const [factoryStr, setFactoryStr] = useState('1.2');
  const [freeStr, setFreeStr] = useState(() => presetToInputText(p.defaultFreeLengthM));
  const [actualStr, setActualStr] = useState('17.5');
  const [addStr, setAddStr] = useState(() => presetToInputText(p.defaultAddPerMeterG));

  const { result, error, errors } = useMemo<{
    result: RefrigerantChargeResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const factory = parseDecimalInput(factoryStr);
    const free = parseDecimalInput(freeStr);
    const actual = parseDecimalInput(actualStr);
    const add = parseDecimalInput(addStr);
    if (factory === null || factory <= 0) errs.factory = 'Gültige Werksfüllung eingeben (> 0 kg)';
    if (free === null || free < 0) errs.free = 'Vorgefüllte Länge eingeben (≥ 0 m)';
    if (actual === null || actual <= 0) errs.actual = 'Gültige Leitungslänge eingeben (> 0 m)';
    if (add === null || add < 0) errs.add = 'Nachfüllmenge eingeben (≥ 0 g/m)';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateRefrigerantCharge({
          factoryChargeKg: factory!,
          freeLengthM: free!,
          actualLengthM: actual!,
          addPerMeterG: add!,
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
  }, [factoryStr, freeStr, actualStr, addStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return [
      { label: 'Nachfüllmenge', value: formatDe(result.addKg, 3), unit: 'kg' },
      { label: 'Zusätzliche Leitungslänge', value: formatDeTrim(result.extraMeters, 1), unit: 'm' },
      { label: 'Neue Gesamtfüllmenge', value: formatDe(result.totalKg, 2), unit: 'kg' },
    ];
  }, [result]);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="propane_tank"
        color="var(--cat-klima)"
        title="Kältemittel-Nachfüllmenge"
        subtitle="Zusatzfüllung für Leitungslänge über der Vorfüllung."
      />

      {result ? (
        <ResultCard
          primaryLabel="Nachfüllmenge"
          primaryValue={formatDeTrim(result.addGrams, 0)}
          primaryUnit="g"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Nachfüllmenge"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <NumberInput
        label="Werksfüllung"
        unit="kg"
        value={factoryStr}
        onChange={setFactoryStr}
        error={errors.factory}
        step={0.1}
        min={0.1}
      />

      <div className="space-y-2">
        <NumberInput
          label="Vorgefüllte Leitungslänge"
          unit="m"
          value={freeStr}
          onChange={setFreeStr}
          error={errors.free}
          step={0.5}
          min={0}
        />
        <QuickChips
          title="Typische Vorfüllung"
          chips={FREE_CHIPS}
          current={parseDecimalInput(freeStr)}
          onSelect={(v) => setFreeStr(presetToInputText(v))}
        />
      </div>

      <div className="space-y-1">
        <NumberInput
          label="Tatsächliche Leitungslänge"
          unit="m"
          value={actualStr}
          onChange={setActualStr}
          error={errors.actual}
          step={0.5}
          min={0.5}
        />
        <RangeSlider
          value={actualStr}
          onChange={setActualStr}
          min={1}
          max={50}
          step={0.5}
          unit="m"
          ariaLabel="Tatsächliche Leitungslänge in Meter"
          className="transition-none"
        />
      </div>

      <div className="space-y-2">
        <NumberInput
          label="Nachfüllmenge pro Meter"
          unit="g/m"
          value={addStr}
          onChange={setAddStr}
          error={errors.add}
          step={5}
          min={0}
        />
        <QuickChips
          title="Typische Nachfüllmenge"
          chips={ADD_CHIPS}
          current={parseDecimalInput(addStr)}
          onSelect={(v) => setAddStr(presetToInputText(v))}
        />
      </div>
    </div>
  );
}
