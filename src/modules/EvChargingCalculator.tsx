import { useMemo, useState } from 'react';
import {
  CompareBar,
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import { calculateEvCharging } from '../calc/evCharging';
import { formatDe } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const POWER_CHIPS = [
  { value: 3.7, label: '3,7 kW' },
  { value: 7.4, label: '7,4 kW' },
  { value: 11, label: '11 kW' },
  { value: 22, label: '22 kW' },
];
const REFERENCE_KW = 11;

export function EvChargingCalculator() {
  const {
    presets: { evCharging: p },
  } = useCalcPresets();
  const [capStr, setCapStr] = useState('60');
  const [startStr, setStartStr] = useState('20');
  const [targetStr, setTargetStr] = useState('80');
  const [powerStr, setPowerStr] = useState('11');
  const [consStr, setConsStr] = useState(() => presetToInputText(p.defaultConsumption));
  const [lossStr, setLossStr] = useState(() => presetToInputText(p.defaultLoss));

  const { result, reference, error, errors } = useMemo(() => {
    const f = {
      cap: parseField(capStr, { gt: 0 }, 'Gültige Akkugröße eingeben (> 0 kWh)'),
      start: parseField(startStr, { ge: 0, le: 100 }, 'Start-SoC zwischen 0 und 100 % eingeben'),
      target: parseField(targetStr, { ge: 0, le: 100 }, 'Ziel-SoC zwischen 0 und 100 % eingeben'),
      power: parseField(powerStr, { gt: 0 }, 'Gültige Ladeleistung eingeben (> 0 kW)'),
      cons: parseField(consStr, { gt: 0 }, 'Gültigen Verbrauch eingeben (> 0 kWh/100 km)'),
      loss: parseField(lossStr, { ge: 0, lt: 100 }, 'Ladeverlust zwischen 0 und 100 % eingeben'),
    };
    const out = runCalc(f, () => {
      const args = [f.cap.value!, f.start.value!, f.target.value!] as const;
      return {
        main: calculateEvCharging(...args, f.power.value!, f.cons.value!, f.loss.value!),
        ref: calculateEvCharging(...args, REFERENCE_KW, f.cons.value!, f.loss.value!),
      };
    });
    const e = { ...out.errors };
    if (f.start.value !== null && f.target.value !== null && f.target.value <= f.start.value)
      e.target = 'Ziel-SoC muss über dem Start-SoC liegen';
    return {
      result: e.target ? null : (out.result?.main ?? null),
      reference: out.result?.ref ?? null,
      error: e.target ? null : out.error,
      errors: e,
    };
  }, [capStr, startStr, targetStr, powerStr, consStr, lossStr]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'In den Akku geladen', value: formatDe(result.batteryKwh, 1), unit: 'kWh' },
            { label: 'Aus dem Netz bezogen', value: formatDe(result.gridKwh, 1), unit: 'kWh' },
            { label: 'Nachgeladene Reichweite', value: formatDe(result.rangeKm, 0), unit: 'km' },
            { label: 'Ladegeschwindigkeit', value: formatDe(result.kmPerHour, 0), unit: 'km/h' },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="ev_station"
        color="var(--cat-elektro)"
        title="Wallbox-Ladezeit & Reichweite"
        subtitle="Ladedauer, geladene Energie und nachgeladene Kilometer."
      />

      {result ? (
        <ResultCard primaryLabel="Ladedauer" primaryValue={result.text} items={items} />
      ) : (
        <ResultCard
          primaryLabel="Ladedauer"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && reference && (
        <CompareBar
          ariaLabel="Ladezeit aktuell gegen 11 kW"
          items={[
            {
              label: `Ladezeit mit ${formatDe(parseDecimalInput(powerStr) ?? 0, 1)} kW`,
              value: result.hours,
              display: result.text,
            },
            {
              label: 'Ladezeit mit 11 kW (Referenz)',
              value: reference.hours,
              display: reference.text,
            },
          ]}
        />
      )}

      <NumberInput
        label="Akkugröße"
        unit="kWh"
        value={capStr}
        onChange={setCapStr}
        error={errors.cap}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Start-SoC"
          unit="%"
          value={startStr}
          onChange={setStartStr}
          error={errors.start}
        />
        <NumberInput
          label="Ziel-SoC"
          unit="%"
          value={targetStr}
          onChange={setTargetStr}
          error={errors.target}
        />
      </div>

      <div className="space-y-2">
        <NumberInput
          label="Ladeleistung"
          unit="kW"
          value={powerStr}
          onChange={setPowerStr}
          error={errors.power}
        />
        <QuickChips
          title="Typische Ladeleistung"
          chips={POWER_CHIPS}
          current={parseDecimalInput(powerStr)}
          onSelect={(v) => setPowerStr(presetToInputText(v))}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Verbrauch"
          unit="kWh/100 km"
          value={consStr}
          onChange={setConsStr}
          error={errors.cons}
        />
        <NumberInput
          label="Ladeverlust"
          unit="%"
          value={lossStr}
          onChange={setLossStr}
          error={errors.loss}
        />
      </div>
    </div>
  );
}
