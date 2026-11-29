import { useMemo, useState } from 'react';
import {
  GaugeBar,
  ModuleHeader,
  NumberInput,
  QuickChips,
  ResultCard,
  type ResultSecondaryItem,
} from '../components';
import { calculatePvAutarky } from '../calc/pvAutarky';
import { formatDe, formatDeSig } from '../lib/format';
import { presetToInputText } from '../lib/calcPresets';
import { parseField, runCalc } from '../lib/fieldParse';
import { parseDecimalInput } from '../lib/numberFormat';
import { useCalcPresets } from '../hooks/useCalcPresets';

const STORAGE_CHIPS = [0, 5, 10, 15].map((v) => ({
  value: v,
  label: v === 0 ? 'ohne' : `${v} kWh`,
}));

export function PvAutarkyCalculator() {
  const {
    presets: { pvAutarky: p },
  } = useCalcPresets();
  const [consStr, setConsStr] = useState('4000');
  const [kwpStr, setKwpStr] = useState('8');
  const [storageStr, setStorageStr] = useState('5');
  const [priceStr, setPriceStr] = useState(() => presetToInputText(p.defaultPriceCt));

  const { result, error, errors } = useMemo(() => {
    const f = {
      cons: parseField(consStr, { gt: 0 }, 'Gültigen Jahresverbrauch eingeben (> 0 kWh)'),
      kwp: parseField(kwpStr, { gt: 0 }, 'Gültige PV-Leistung eingeben (> 0 kWp)'),
      storage: parseField(storageStr, { ge: 0 }, 'Speicherkapazität eingeben (≥ 0 kWh)'),
      price: parseField(priceStr, { gt: 0 }, 'Gültigen Strompreis eingeben (> 0 ct/kWh)'),
    };
    return runCalc(f, () =>
      calculatePvAutarky(
        f.cons.value!,
        f.kwp.value!,
        f.storage.value!,
        f.price.value!,
        p.defaultYield
      )
    );
  }, [consStr, kwpStr, storageStr, priceStr, p.defaultYield]);

  const items = useMemo<ResultSecondaryItem[]>(
    () =>
      result
        ? [
            { label: 'PV-Jahresertrag', value: formatDeSig(result.yieldKwh, 5), unit: 'kWh' },
            {
              label: 'Autarkiegrad ohne Speicher',
              value: formatDe(result.autarkyNoStoragePercent, 0),
              unit: '%',
            },
            {
              label: 'Selbst genutzter Strom',
              value: formatDeSig(result.selfUseKwh, 5),
              unit: 'kWh/a',
            },
            {
              label: 'Eigenverbrauchsquote',
              value: formatDe(result.selfUseSharePercent, 0),
              unit: '%',
            },
            { label: 'Geschätzte Ersparnis', value: formatDe(result.savingsEuro, 0), unit: '€/a' },
          ]
        : [],
    [result]
  );

  return (
    <div className="space-y-6 pb-6">
      <ModuleHeader
        icon="wb_sunny"
        color="var(--cat-elektro)"
        title="PV-Autarkie-Überschlag"
        subtitle={`Autarkiegrad und Ersparnis als Näherung (ca. ${p.defaultYield} kWh/kWp).`}
      />

      {result ? (
        <ResultCard
          primaryLabel="Autarkiegrad"
          primaryValue={formatDe(result.autarkyPercent, 0)}
          primaryUnit="%"
          items={items}
        />
      ) : (
        <ResultCard
          primaryLabel="Autarkiegrad"
          primaryValue="—"
          emptyText={error ?? 'Bitte alle Felder mit gültigen Zahlen ausfüllen.'}
        />
      )}

      {result && (
        <GaugeBar
          label="Autarkiegrad"
          value={result.autarkyPercent}
          min={0}
          max={100}
          unit="%"
          zones={[
            { to: 30, tone: 'warn' },
            { to: 100, tone: 'ok' },
          ]}
          labels={[0, 30, 60, 100]}
          formatValue={(v) => formatDe(v, 0)}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <NumberInput
          label="Jahresverbrauch"
          unit="kWh"
          value={consStr}
          onChange={setConsStr}
          error={errors.cons}
        />
        <NumberInput
          label="PV-Leistung"
          unit="kWp"
          value={kwpStr}
          onChange={setKwpStr}
          error={errors.kwp}
        />
      </div>

      <div className="space-y-2">
        <NumberInput
          label="Speicher-Nutzkapazität"
          unit="kWh"
          value={storageStr}
          onChange={setStorageStr}
          error={errors.storage}
        />
        <QuickChips
          title="Typische Speichergröße"
          chips={STORAGE_CHIPS}
          current={parseDecimalInput(storageStr)}
          onSelect={(v) => setStorageStr(String(v))}
        />
      </div>

      <NumberInput
        label="Strompreis"
        unit="ct/kWh"
        value={priceStr}
        onChange={setPriceStr}
        error={errors.price}
      />
      <p className="text-[12px] text-[var(--text-tertiary)]">
        Näherung ohne Lastprofil und ohne Einspeisevergütung. Für eine genaue Planung eine
        Simulation verwenden.
      </p>
    </div>
  );
}
