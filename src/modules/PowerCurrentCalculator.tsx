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
  PHASE_VOLTAGE,
  calculatePowerCurrent,
  type PowerCurrentMode,
  type PowerCurrentResult,
  type PowerPhase,
} from '../calc/powerCurrent';
import { formatDe, formatDeTrim } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const COS_CHIPS = [
  { value: 1, label: '1,0 Heizstab' },
  { value: 0.95, label: '0,95 Inverter' },
  { value: 0.85, label: '0,85 Motor' },
] as const;

export function PowerCurrentCalculator() {
  const {
    presets: { powerCurrent: presets },
  } = useCalcPresets();

  const [mode, setMode] = useState<PowerCurrentMode>('current');
  const [phase, setPhase] = useState<PowerPhase>(presets.defaultVoltage === 230 ? '1ph' : '3ph');
  const [cosStr, setCosStr] = useState<string>(() => presetToInputText(presets.defaultCosPhi));
  const [powerStr, setPowerStr] = useState<string>('9');
  const [currentStr, setCurrentStr] = useState<string>('16');

  const { result, error, errors } = useMemo<{
    result: PowerCurrentResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const cos = parseDecimalInput(cosStr);
    if (cos === null || cos <= 0 || cos > 1) errs.cos = 'cos φ zwischen 0,1 und 1,0 eingeben';
    const raw = parseDecimalInput(mode === 'current' ? powerStr : currentStr);
    if (raw === null || raw <= 0) {
      errs.value =
        mode === 'current'
          ? 'Gültige Leistung eingeben (> 0 kW)'
          : 'Gültigen Strom eingeben (> 0 A)';
    }
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculatePowerCurrent({
          mode,
          phase,
          cosPhi: cos!,
          powerKw: mode === 'current' ? raw! : undefined,
          currentA: mode === 'power' ? raw! : undefined,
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
  }, [mode, phase, cosStr, powerStr, currentStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    const list: ResultSecondaryItem[] = [];
    if (result.mode === 'current') {
      list.push({ label: 'Wirkleistung P', value: formatDeTrim(result.powerKw, 2), unit: 'kW' });
    } else {
      list.push({ label: 'Strom I', value: formatDe(result.currentA, 2), unit: 'A' });
    }
    list.push(
      { label: 'Scheinleistung S', value: formatDe(result.apparentKva, 2), unit: 'kVA' },
      { label: 'Spannung U', value: String(result.voltage), unit: 'V' },
      {
        label: 'LS-Schalter (Orientierung)',
        value: result.breakerA === null ? '> 63' : String(result.breakerA),
        unit: 'A',
      }
    );
    return list;
  }, [result]);

  const cosValue = parseDecimalInput(cosStr);

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="bolt"
        color="var(--cat-elektro)"
        title="Leistung & Strom"
        subtitle={`Netz ${PHASE_VOLTAGE[phase]} V: ${phase === '3ph' ? 'I = P / (√3 · U · cos φ)' : 'I = P / (U · cos φ)'}`}
      />

      {result ? (
        <ResultCard
          primaryLabel={result.mode === 'current' ? 'Strom I' : 'Wirkleistung P'}
          primaryValue={
            result.mode === 'current' ? formatDe(result.currentA, 2) : formatDe(result.powerKw, 2)
          }
          primaryUnit={result.mode === 'current' ? 'A' : 'kW'}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel={mode === 'current' ? 'Strom I' : 'Wirkleistung P'}
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">
          Berechnungsziel
        </label>
        <SegmentedControl<PowerCurrentMode>
          ariaLabel="Berechnungsziel"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'current', label: 'Strom I' },
            { value: 'power', label: 'Leistung P' },
          ]}
        />
      </section>

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Netz</label>
        <SegmentedControl<PowerPhase>
          ariaLabel="Netz"
          value={phase}
          onChange={setPhase}
          options={[
            { value: '1ph', label: '1~ (230 V)' },
            { value: '3ph', label: '3~ (400 V)' },
          ]}
        />
      </section>

      <div className="space-y-1">
        {mode === 'current' ? (
          <>
            <NumberInput
              label="Leistung P"
              unit="kW"
              value={powerStr}
              onChange={setPowerStr}
              placeholder="9"
              error={errors.value}
            />
            <RangeSlider
              value={powerStr}
              onChange={setPowerStr}
              min={0.5}
              max={30}
              step={0.1}
              unit="kW"
              minLabel="0,5 kW"
              maxLabel="30 kW"
              ariaLabel="Leistung in Kilowatt"
              className="transition-none"
            />
          </>
        ) : (
          <>
            <NumberInput
              label="Strom I"
              unit="A"
              value={currentStr}
              onChange={setCurrentStr}
              placeholder="16"
              error={errors.value}
            />
            <RangeSlider
              value={currentStr}
              onChange={setCurrentStr}
              min={1}
              max={63}
              step={1}
              unit="A"
              minLabel="1 A"
              maxLabel="63 A"
              ariaLabel="Strom in Ampere"
              className="transition-none"
            />
          </>
        )}
      </div>

      <div className="space-y-2">
        <NumberInput
          label="Leistungsfaktor cos φ"
          unit="–"
          value={cosStr}
          onChange={setCosStr}
          placeholder="0.95"
          error={errors.cos}
        />
        <QuickChips
          title="Typischer cos φ"
          chips={COS_CHIPS}
          current={cosValue}
          onSelect={(v) => setCosStr(presetToInputText(v))}
        />
      </div>
    </div>
  );
}
