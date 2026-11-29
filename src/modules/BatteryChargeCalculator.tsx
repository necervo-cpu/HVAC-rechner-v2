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
  calculateBattery,
  formatDuration,
  type BatteryMode,
  type BatteryResult,
} from '../calc/batteryCharge';
import { formatDe } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

export function BatteryChargeCalculator() {
  const {
    presets: { batteryCharge: p },
  } = useCalcPresets();

  const [mode, setMode] = useState<BatteryMode>('charge');
  const [capStr, setCapStr] = useState('10');
  const [socStr, setSocStr] = useState('20');
  const [targetStr, setTargetStr] = useState('100');
  const [powerStr, setPowerStr] = useState('4');
  const [effStr, setEffStr] = useState(() => presetToInputText(p.defaultEfficiency));

  const changeMode = (m: BatteryMode) => {
    setMode(m);
    setSocStr(m === 'charge' ? '20' : '90');
    setTargetStr(m === 'charge' ? '100' : presetToInputText(p.defaultMinSoc));
  };

  const { result, error, errors } = useMemo<{
    result: BatteryResult | null;
    error: string | null;
    errors: Record<string, string>;
  }>(() => {
    const errs: Record<string, string> = {};
    const cap = parseDecimalInput(capStr);
    const soc = parseDecimalInput(socStr);
    const target = parseDecimalInput(targetStr);
    const power = parseDecimalInput(powerStr);
    const eff = parseDecimalInput(effStr);
    if (cap === null || cap <= 0) errs.cap = 'Gültige Kapazität eingeben (> 0 kWh)';
    if (soc === null || soc < 0 || soc > 100) errs.soc = 'SoC zwischen 0 und 100 % eingeben';
    if (target === null || target < 0 || target > 100)
      errs.target = 'Ziel-SoC zwischen 0 und 100 % eingeben';
    if (power === null || power <= 0) errs.power = 'Gültige Leistung eingeben (> 0 kW)';
    if (eff === null || eff <= 0 || eff > 100)
      errs.eff = 'Wirkungsgrad zwischen 1 und 100 % eingeben';
    if (Object.keys(errs).length > 0) return { result: null, error: null, errors: errs };
    try {
      return {
        result: calculateBattery({
          mode,
          capacityKwh: cap!,
          socPercent: soc!,
          targetSocPercent: target!,
          powerKw: power!,
          efficiencyPercent: eff!,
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
  }, [mode, capStr, socStr, targetStr, powerStr, effStr]);

  const items = useMemo<ResultSecondaryItem[]>(() => {
    if (!result) return [];
    return result.mode === 'charge'
      ? [
          {
            label: 'Energie in den Speicher',
            value: formatDe(result.storedEnergyKwh, 2),
            unit: 'kWh',
          },
          { label: 'Energie aus dem Netz', value: formatDe(result.gridEnergyKwh, 2), unit: 'kWh' },
        ]
      : [
          {
            label: 'Energie aus dem Speicher',
            value: formatDe(result.storedEnergyKwh, 2),
            unit: 'kWh',
          },
          {
            label: 'Nutzbare Energie am Ausgang',
            value: formatDe(result.gridEnergyKwh, 2),
            unit: 'kWh',
          },
        ];
  }, [result]);

  const label = mode === 'charge' ? 'Ladedauer' : 'Restlaufzeit';

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="battery_charging_full"
        color="var(--cat-elektro)"
        title="Speicher-Ladezeit & Restlaufzeit"
        subtitle="Dauer aus Kapazität, SoC, Leistung und Wirkungsgrad."
      />

      {result ? (
        <ResultCard
          primaryLabel={label}
          primaryValue={formatDuration(result.totalMinutes)}
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel={label}
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      <section className="space-y-2">
        <label className="text-[13px] font-medium text-[var(--text-secondary)]">Betrieb</label>
        <SegmentedControl<BatteryMode>
          ariaLabel="Betrieb"
          value={mode}
          onChange={changeMode}
          options={[
            { value: 'charge', label: 'Laden' },
            { value: 'discharge', label: 'Entladen' },
          ]}
        />
      </section>

      <NumberInput
        label="Nutzkapazität C"
        unit="kWh"
        value={capStr}
        onChange={setCapStr}
        error={errors.cap}
      />

      <div className="space-y-1">
        <NumberInput
          label="Aktueller SoC"
          unit="%"
          value={socStr}
          onChange={setSocStr}
          error={errors.soc}
        />
        <RangeSlider
          value={socStr}
          onChange={setSocStr}
          min={0}
          max={100}
          step={1}
          unit="%"
          ariaLabel="Aktueller Ladezustand in Prozent"
          className="transition-none"
        />
      </div>

      <div className="space-y-1">
        <NumberInput
          label="Ziel-SoC"
          unit="%"
          value={targetStr}
          onChange={setTargetStr}
          error={errors.target}
        />
        <RangeSlider
          value={targetStr}
          onChange={setTargetStr}
          min={0}
          max={100}
          step={1}
          unit="%"
          ariaLabel="Ziel-Ladezustand in Prozent"
          className="transition-none"
        />
      </div>

      <div className="space-y-1">
        <NumberInput
          label="Leistung P"
          unit="kW"
          value={powerStr}
          onChange={setPowerStr}
          error={errors.power}
        />
        <RangeSlider
          value={powerStr}
          onChange={setPowerStr}
          min={0.5}
          max={25}
          step={0.5}
          unit="kW"
          minLabel="0,5 kW"
          maxLabel="25 kW"
          ariaLabel="Leistung in Kilowatt"
          className="transition-none"
        />
      </div>

      <NumberInput
        label="Wirkungsgrad η"
        unit="%"
        value={effStr}
        onChange={setEffStr}
        error={errors.eff}
      />
    </div>
  );
}
